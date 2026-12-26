"use client";

import { useEffect, useRef, useState } from "react";
import { Guide, GUIDE_CSS } from "@/components/home/CreddaIdentityScene";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { buildRoad, lengthAt, nearest, pointAt, type Leg, type Pt, type Road } from "@/components/about/road";
import s from "@/components/about/about.module.css";

/** Hauteur du « crayon » dans l'écran, en fraction de la fenêtre. */
const PEN = 0.62;
/** Le personnage : largeur, hauteur, et part de la hauteur où se trouvent ses pieds. */
const W = 74;
const H = (W * 430) / 220;
const FEET = 0.955;

/** Étire une droite, ou découvre un arc par un triangle qui tourne autour de son centre. */
function reveal(el: HTMLElement, leg: Leg, k: number) {
  if (leg.kind === "v") el.style.transform = `scaleY(${k})`;
  else if (leg.kind === "h") el.style.transform = `scaleX(${k})`;
  else {
    const far = leg.r * 3;
    const at = (a: number) => `${leg.r + far * Math.cos(a)}px ${leg.r + far * Math.sin(a)}px`;
    const eps = 0.04 * leg.sweep;
    el.style.clipPath = k <= 0 ? "inset(50%)" : `polygon(${leg.r}px ${leg.r}px, ${at(leg.a0 - eps)}, ${at(leg.a0 + leg.sweep * (Math.PI / 2) * k + eps)})`;
  }
}

function LegShape({ leg, width }: { leg: Leg; width: number }) {
  const color = leg.dark ? s.dark : undefined;
  if (leg.kind === "c") {
    const p = (a: number) => `${leg.r + leg.r * Math.cos(a)} ${leg.r + leg.r * Math.sin(a)}`;
    return (
      <svg data-leg className={`${s.arc} ${color ?? ""}`} width={leg.r * 2} height={leg.r * 2} style={{ left: leg.cx - leg.r, top: leg.cy - leg.r, clipPath: "inset(50%)" }}>
        <path d={`M${p(leg.a0)} A${leg.r} ${leg.r} 0 0 ${leg.sweep > 0 ? 1 : 0} ${p(leg.a0 + (leg.sweep * Math.PI) / 2)}`} fill="none" stroke="currentColor" strokeWidth={width} />
      </svg>
    );
  }
  const vertical = leg.kind === "v";
  return (
    <span
      data-leg
      className={`${s.leg} ${color ?? ""}`}
      style={
        vertical
          ? { left: leg.x - width / 2, top: leg.y - 0.5, width, height: leg.len + 1, transformOrigin: "50% 0", transform: "scaleY(0)" }
          : { left: leg.dir > 0 ? leg.x - 0.5 : leg.x - leg.len - 0.5, top: leg.y - width / 2, width: leg.len + 1, height: width, transformOrigin: leg.dir > 0 ? "0 50%" : "100% 50%", transform: "scaleX(0)" }
      }
    />
  );
}

/**
 * Le chemin : une seule ligne verte, de Goma en 2008 au formulaire de contact.
 *
 * Les sections posent des repères (`data-way`) ; la route traverse la page de
 * l'un à l'autre. Sur téléphone, seuls les repères visibles comptent et la ligne
 * suit simplement le bord. Les étapes (`data-stop`) s'allument au passage. Le
 * personnage n'apparaît que sur la portion `data-walk` : la frise des années.
 * En mouvement réduit, tout est déjà tracé et personne ne marche.
 */
export default function AboutRoad({ children }: { children: React.ReactNode }) {
  const reduce = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const walkerRef = useRef<HTMLDivElement>(null);
  const guideRef = useRef<SVGSVGElement>(null);
  const drawn = useRef(0);
  const [road, setRoad] = useState<{ data: Road; width: number } | null>(null);

  /* Mesure : à l'ouverture, puis à chaque changement de taille. */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let key = "";
    const measure = () => {
      const o = root.getBoundingClientRect();
      const marks: Pt[] = [];
      root.querySelectorAll<HTMLElement>("[data-way]").forEach((el) => {
        if (!el.getClientRects().length) return;
        const r = el.getBoundingClientRect();
        marks.push({ x: Math.round(r.left - o.left), y: Math.round(r.top - o.top) });
      });
      if (marks.length < 2) return;
      const bands = [...root.querySelectorAll<HTMLElement>("[data-dark]")].map((el): [number, number] => {
        const r = el.getBoundingClientRect();
        return [r.top - o.top, r.bottom - o.top];
      });
      const next = JSON.stringify([marks, bands]);
      if (next === key) return;
      key = next;
      setRoad({ data: buildRoad(marks, bands, window.innerHeight * 0.24), width: window.innerWidth >= 1024 ? 6 : 4 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  /* Dessin au défilement. */
  useEffect(() => {
    const root = rootRef.current;
    const layer = layerRef.current;
    if (!root || !layer || !road) return;
    const { data } = road;
    const els = [...layer.querySelectorAll<HTMLElement>("[data-leg]")];
    const last = new Array<number>(els.length).fill(-1);
    const o = root.getBoundingClientRect();
    const stops = [...root.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => {
      const r = el.getBoundingClientRect();
      return { el, s: nearest(data, { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 }) };
    });
    const years = stops.filter((q) => q.el.dataset.stop === "year");
    const walk = root.querySelector<HTMLElement>("[data-walk]")?.getBoundingClientRect();
    const zone = walk ? [walk.top - o.top - 8, walk.bottom - o.top] : null;

    const paint = (v: number, moving: boolean) => {
      data.legs.forEach((leg, i) => {
        const k = Math.min(1, Math.max(0, (v - leg.from) / leg.len));
        if (k !== last[i]) reveal(els[i], leg, (last[i] = k));
      });
      stops.forEach((q) => q.el.toggleAttribute("data-on", v >= q.s - 2));
      const walker = walkerRef.current;
      if (!walker || !zone) return;
      const p = pointAt(data, v);
      const here = p.y >= zone[0] && p.y <= zone[1];
      walker.style.opacity = here ? "1" : "0";
      if (!here) return;
      walker.style.transform = `translate3d(${p.x - W / 2}px, ${p.y - H * FEET}px, 0)`;
      const atYear = years.some((q) => Math.abs(q.s - v) < 46);
      guideRef.current?.setAttribute("data-walk", moving ? "1" : "0");
      guideRef.current?.setAttribute("data-face", atYear ? "surprised" : "confused");
      guideRef.current?.setAttribute("data-arm", atYear ? "idea" : "rest");
    };

    if (reduce) {
      paint(data.length, false);
      return;
    }

    let raf = 0;
    let before = 0;
    // À l'ouverture, la première traversée se dessine sans attendre le défilement.
    const opening = data.legs[0].kind === "h" ? data.corners[1].s + 60 : 0;
    const target = () => Math.max(opening, lengthAt(data, window.innerHeight * PEN - root.getBoundingClientRect().top));
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - (before || now - 16)) / 1000);
      before = now;
      const goal = target();
      const gap = goal - drawn.current;
      const done = Math.abs(gap) < 0.6;
      drawn.current = done ? goal : drawn.current + gap * (1 - Math.exp(-dt * 6));
      paint(drawn.current, Math.abs(gap) > 14);
      raf = done ? 0 : requestAnimationFrame(frame);
    };
    const kick = () => {
      if (raf) return;
      before = 0;
      raf = requestAnimationFrame(frame);
    };
    paint(drawn.current, false);
    kick();
    window.addEventListener("scroll", kick, { passive: true });
    return () => {
      window.removeEventListener("scroll", kick);
      cancelAnimationFrame(raf);
    };
  }, [road, reduce]);

  return (
    <div ref={rootRef} className={s.root}>
      <style>{GUIDE_CSS}</style>
      <div ref={layerRef} aria-hidden className={s.layer}>
        {road?.data.legs.map((leg, i) => <LegShape key={i} leg={leg} width={road.width} />)}
      </div>
      {children}
      {!reduce && (
        <div ref={walkerRef} aria-hidden className={s.walker} style={{ width: W, height: H }}>
          <Guide svgRef={guideRef} />
        </div>
      )}
    </div>
  );
}
