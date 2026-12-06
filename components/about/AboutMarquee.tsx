"use client";

import { useTranslations } from "next-intl";

/**
 * Devise du centre défilant en grand format.
 *
 * Le texte est dupliqué pour que la boucle soit continue ; la copie est
 * masquée aux lecteurs d'écran. L'animation s'arrête lorsque la personne
 * demande moins de mouvement, règle déjà posée globalement.
 */
export default function AboutMarquee() {
  const t = useTranslations("AboutPage");
  const text = t("marquee");

  return (
    <section className="relative overflow-hidden py-8 lg:py-12 border-y border-border/30">
      <div className="pointer-events-none absolute -left-32 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-primary/20 blur-[90px]" />

      <div className="about-marquee flex w-max whitespace-nowrap">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            aria-hidden={i > 0}
            className="px-8 font-serif text-[6vw] md:text-[4vw] lg:text-[2.6vw] font-bold leading-[1.2] tracking-tight text-foreground"
          >
            {text}
          </span>
        ))}
      </div>

      {/* Boucle propre à ce bandeau : les trois copies défilent d'un tiers. */}
      <style jsx>{`
        .about-marquee {
          animation: about-marquee-scroll 38s linear infinite;
        }
        @keyframes about-marquee-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-33.333%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .about-marquee { animation: none; }
        }
      `}</style>
    </section>
  );
}
