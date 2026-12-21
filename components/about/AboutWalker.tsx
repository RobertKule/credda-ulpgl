"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { Guide, GUIDE_CSS } from "@/components/home/CreddaIdentityScene";

const W = 116; // largeur du personnage, en px
const H = (W * 430) / 220;

/**
 * Le personnage dessiné de l'accueil, qui va là où se trouve la question.
 *
 * Chaque question (`[data-aq]`) a un numéro. Impair, il se tient à gauche de son
 * titre ; pair, à droite : côte à côte, les pieds posés au bas de la réponse.
 * Quand la question suivante arrive à l'écran, il s'y rend en marchant,
 * perplexe (« ? »), puis s'arrête et s'exclame (« ! ») : il a sa réponse.
 * À la toute dernière question, sa tête grossit et les « ? » reviennent :
 * c'est lui qui la pose. Il est positionné dans la page (pas dans l'écran) :
 * il reste donc à côté de sa question quand on défile.
 *
 * Non affiché sur écran étroit (pas de place de part et d'autre du titre) ni si
 * l'on préfère moins d'animations.
 */
export default function AboutWalker() {
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const guide = svg.current;
    if (!el || !guide || reduce) return;

    const hiddenX = -H;
    let x = hiddenX;
    let y = 0; // coordonnées dans la page
    let tx = hiddenX;
    let ty = 0;
    let started = false;
    let raf = 0;
    let last = 0;
    let state = "";
    let big = false;

    const set = (face: string, arm: string, walk: string) => {
      const key = face + arm + walk + big;
      if (key === state) return;
      state = key;
      guide.setAttribute("data-face", face);
      guide.setAttribute("data-arm", arm);
      guide.setAttribute("data-walk", walk);
      guide.setAttribute("data-big", big ? "1" : "0");
    };

    const paint = () => {
      el.style.transform = `translate3d(${x}px,${y - window.scrollY}px,0)`;
    };

    /** Où se tenir : à côté du titre et de la réponse de la question courante. */
    const place = () => {
      const vw = document.documentElement.clientWidth;
      const qs = [...document.querySelectorAll<HTMLElement>("[data-aq]")];
      const lastQ = Math.max(0, ...qs.map((q) => Number(q.dataset.aq)));
      let cur: HTMLElement | null = null;
      for (const q of qs) {
        if (q.getBoundingClientRect().top < window.innerHeight * 0.78) cur = q;
      }
      // Dernière section franchie : il s'en va avant le pied de page.
      const sec = cur?.closest("section");
      if (cur && Number(cur.dataset.aq) === lastQ && sec && sec.getBoundingClientRect().bottom < window.innerHeight * 0.6) cur = null;

      big = !!cur && Number(cur.dataset.aq) === lastQ;
      if (!cur || vw < 1180) {
        tx = hiddenX;
        return;
      }
      const n = Number(cur.dataset.aq);
      const h2 = cur.querySelector("h2");
      const ans = cur.querySelector<HTMLElement>("[data-aq-answer]");
      if (!h2) return;
      const range = document.createRange();
      range.selectNodeContents(h2);
      const a = range.getBoundingClientRect();
      const b = ans?.getBoundingClientRect() ?? a;
      const left = Math.min(a.left, b.left);
      const right = Math.max(a.right, b.right);
      const gap = 26;
      const cx = n % 2 === 1 ? left - W - gap : right + gap;
      tx = Math.min(vw - W - 6, Math.max(6, cx));
      // Pieds posés au bas de la réponse (le dessin garde ~4 % de marge sous les pieds).
      ty = (ans ? b.bottom : a.bottom) + window.scrollY + 6 - H * 0.96;
      if (!started) {
        // Première apparition : il entre par la gauche, à hauteur de sa question.
        y = ty;
        started = true;
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const dx = tx - x;
      const dy = ty - y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1) {
        const speed = Math.min(1100, Math.max(260, dist * 2.4));
        const step = Math.min(dist, speed * dt);
        x += (dx / dist) * step;
        y += (dy / dist) * step;
        set("confused", "rest", "1");
        raf = requestAnimationFrame(frame);
      } else {
        x = tx;
        y = ty;
        if (tx === hiddenX) set("confused", "rest", "0");
        else if (big) set("confused", "rest", "0");
        else set("surprised", "idea", "0");
        last = 0;
        raf = 0;
      }
      paint();
    };

    const kick = () => {
      place();
      if (!raf) raf = requestAnimationFrame(frame);
      else paint();
    };

    paint();
    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      cancelAnimationFrame(raf);
    };
  }, [reduce]);

  if (reduce) return null;

  return (
    <div
      ref={wrap}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-30 hidden xl:block"
      style={{ width: W, height: H, willChange: "transform" }}
    >
      <style>{GUIDE_CSS}</style>
      <Guide svgRef={svg} />
    </div>
  );
}
