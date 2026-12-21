"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { m as motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

const ORDER = ["all", "videos", "gallery"] as const;

interface ArrowPath {
  id: string;
  line: string;
  head: string;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (k: number) => k * k * (3 - 2 * k);

/**
 * Passerelle entre les cartes de chiffres et la barre de filtres.
 *
 * Des flèches en pointillés partent de chaque carte vers l'onglet qui lui
 * correspond. Elles se dessinent pendant que la page défile, puis repartent
 * vers l'explorateur et laissent la place à un bouton « Parcourir », pour
 * qu'on ne croie pas la page terminée.
 *
 * Les valeurs sont écrites directement dans le DOM depuis la progression du
 * défilement : aucun rendu React pendant le mouvement.
 */
export default function MediaGuide() {
  const t = useTranslations("MediaCenter.explorer");
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const blockRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<ArrowPath[]>([]);

  // Trajets : du bas de chaque carte au haut de l'onglet correspondant.
  const measure = useCallback(() => {
    const block = blockRef.current;
    if (!block) return;
    const br = block.getBoundingClientRect();
    const H = br.height;
    const next: ArrowPath[] = [];
    for (const id of ORDER) {
      const card = document.querySelector(`[data-stat-card="${id}"]`);
      const tab = document.querySelector(`[data-filter-tab="${id}"]`);
      if (!card || !tab) continue;
      const c = card.getBoundingClientRect();
      const tb = tab.getBoundingClientRect();
      const x0 = c.left + c.width / 2 - br.left;
      const y0 = c.bottom - br.top + 8;
      const x1 = tb.left + tb.width / 2 - br.left;
      const y1 = H - 16;
      const dy = y1 - y0;
      next.push({
        id,
        line: `M ${x0} ${y0} C ${x0} ${y0 + dy * 0.6}, ${x1} ${y1 - dy * 0.5}, ${x1} ${y1}`,
        head: `M ${x1 - 8} ${y1 - 11} L ${x1} ${y1} L ${x1 + 8} ${y1 - 11}`,
      });
    }
    setPaths(next);
  }, []);

  useEffect(() => {
    const ro = new ResizeObserver(measure);
    if (blockRef.current) ro.observe(blockRef.current);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    // Les cartes arrivent avec une petite animation : on remesure une fois qu'elles sont posées.
    const late = window.setTimeout(measure, 1600);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.clearTimeout(late);
    };
  }, [measure]);

  const { scrollYProgress } = useScroll({ target: blockRef, offset: ["start 92%", "end 25%"] });

  const apply = useCallback(
    (p: number) => {
      const draw = reduce ? 1 : smooth(clamp(p / 0.42));
      const exit = reduce ? 0 : smooth(clamp((p - 0.68) / 0.3));
      const svg = svgRef.current;
      if (svg) {
        svg.querySelectorAll<SVGPathElement>("[data-draw]").forEach((el, i) => {
          // Chaque flèche démarre un peu après la précédente.
          const local = reduce ? 1 : smooth(clamp((p / 0.42 - i * 0.12) / (1 - i * 0.12)));
          el.style.strokeDashoffset = String(1 - local - exit);
        });
        svg.querySelectorAll<SVGPathElement>("[data-head]").forEach((el) => {
          el.style.opacity = String(clamp((draw - 0.9) / 0.1) * (1 - clamp(exit / 0.25)));
        });
      }
      const btn = buttonRef.current;
      if (btn) {
        const o = reduce ? 1 : smooth(clamp((p - 0.74) / 0.2));
        btn.style.opacity = String(o);
        btn.style.transform = `translate(-50%, ${(1 - o) * 14}px)`;
        btn.style.visibility = o > 0.02 ? "visible" : "hidden";
      }
    },
    [reduce]
  );

  useMotionValueEvent(scrollYProgress, "change", apply);
  // Les trajets viennent d'être (re)dessinés : on leur applique l'état courant.
  useEffect(() => {
    apply(scrollYProgress.get());
  }, [paths, apply, scrollYProgress]);

  const goNext = () =>
    document.getElementById("mediatheque")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });

  return (
    <div ref={blockRef} className="relative h-28 lg:h-[300px]" aria-hidden={false}>
      {/* Flèches en pointillés (grands écrans) */}
      <svg
        ref={svgRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible text-primary dark:text-green-400 lg:block"
      >
        <defs>
          {paths.map((p) => (
            <mask key={p.id} id={`${uid}-${p.id}`} maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="6000" height="6000">
              <path data-draw d={p.line} pathLength={1} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="1 2" style={{ strokeDashoffset: 1 }} />
            </mask>
          ))}
        </defs>
        {paths.map((p) => (
          <g key={p.id}>
            <path d={p.line} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeDasharray="0.1 9" mask={`url(#${uid}-${p.id})`} />
            <path data-head d={p.head} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0 }} />
          </g>
        ))}
      </svg>

      {/* Bouton qui prend le relais quand les flèches repartent */}
      <div ref={buttonRef} style={{ opacity: 0, visibility: "hidden", transform: "translate(-50%, 14px)" }} className="absolute bottom-4 left-1/2 z-10 lg:bottom-10">
        <button
          type="button"
          onClick={goNext}
          aria-label={t("scroll")}
          className="group/cue flex flex-col items-center gap-2 text-foreground focus:outline-none"
        >
          <span className="rounded-full border border-border/60 bg-card/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.25em] shadow-sm backdrop-blur-md">
            {t("scroll")}
          </span>
          <motion.span
            animate={reduce ? undefined : { y: [0, 7, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/40 bg-primary text-primary-foreground shadow-lg shadow-primary/30 group-focus-visible/cue:ring-4 group-focus-visible/cue:ring-primary/40"
          >
            <ChevronDown className="h-6 w-6" strokeWidth={2.25} />
          </motion.span>
        </button>
      </div>
    </div>
  );
}
