"use client";

import { useState } from "react";
import Image from "next/image";

/** Une photo par mot du titre, dans le même ordre que `hero.title_carousel`. */
export const HERO_STAGE = [
  { src: "/images/foret.jpeg", position: "50% 35%" },
  { src: "/images/hero/profKenedyWithEtudiant3.jpeg", position: "50% 40%" },
  { src: "/images/hero/onSiteCredda.jpeg", position: "38% 45%" },
  { src: "/images/hero/profKenedyHero2.jpeg", position: "50% 35%" },
  { src: "/images/hero/surlaClinique.jpg", position: "50% 30%" },
];

/**
 * Les photos empilées. La nouvelle entre par un volet qui glisse pendant que
 * l'image avance en sens contraire ; l'ancienne reste dessous jusqu'au bout.
 * Les animations sont en CSS : la première joue avant même l'arrivée du JavaScript.
 */
export default function HeroStage({ active, previous, alts }: { active: number; previous: number | null; alts: string[] }) {
  // Une photo n'est chargée que lorsqu'elle va servir, puis reste en place.
  const [ready, setReady] = useState<number[]>([]);
  const wanted = (i: number) => i === active || i === previous || ready.includes(i);

  return (
    <div className="absolute inset-0 isolate overflow-hidden bg-[#07150C]">
      {HERO_STAGE.map((slide, i) => {
        const isActive = i === active;
        // La suivante n'est demandée qu'une fois l'actuelle affichée.
        const isNext = i === (active + 1) % HERO_STAGE.length && ready.includes(active);
        if (!wanted(i) && !isNext) return null;
        const state = !isActive ? (i === previous ? "under" : "off") : previous === null ? "intro" : "in";
        return (
          <div key={slide.src} data-state={state} aria-hidden={!isActive} className="hero-slide absolute inset-0">
            <div className="hero-slide-shift absolute inset-0">
              <Image
                src={slide.src}
                alt={isActive ? alts[i] ?? "" : ""}
                fill
                priority={i === 0}
                loading={i === 0 ? undefined : "eager"}
                sizes="(orientation: portrait) 150vw, 100vw"
                className="hero-slide-img object-cover"
                style={{ objectPosition: slide.position }}
                onLoad={() => setReady((r) => (r.includes(i) ? r : [...r, i]))}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
