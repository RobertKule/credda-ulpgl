"use client";

import Image from "next/image";
import { m as motion } from "framer-motion";
import { useTranslations } from "next-intl";

const EASE = [0.22, 1, 0.36, 1] as const;

/* Logos réellement présents dans public/images/partenaires. */
const LOGOS = [
  { file: "Monusco.webp", label: "MONUSCO" },
  { file: "PNUD.webp", label: "Programme des Nations unies pour le développement" },
  { file: "worldbank.webp", label: "Banque mondiale" },
  { file: "Harvard.webp", label: "Harvard Humanitarian Initiative" },
  { file: "Oxford.webp", label: "Université d'Oxford" },
  { file: "McCain.webp", label: "McCain Institute" },
  { file: "Northwestern.webp", label: "Northwestern University" },
  { file: "Morehouse.webp", label: "Morehouse College" },
  { file: "Amnesty.webp", label: "Amnesty International" },
  { file: "Ceni.webp", label: "Commission électorale nationale indépendante" },
  { file: "Uhaki.webp", label: "Programme Uhaki Safi" },
  { file: "TWB.webp", label: "Translators Without Borders" },
  { file: "AFREWATCH.png", label: "AFREWATCH" },
  { file: "fund_for_global_human_rights_logo.jpg", label: "Fund for Global Human Rights" },
  { file: "ulpgl.webp", label: "ULPGL" },
];

/** Institutions dont le logo n'est pas disponible : citées en toutes lettres. */
const WITHOUT_LOGO = [
  "Programme alimentaire mondial",
  "Search for Common Ground",
  "Université du Michigan",
  "NURU SARL",
  "ABA ROLI",
  "Heal Africa",
  "Bureau d'Étude Scientifique et Technique",
  "Management Systems International",
  "International Rescue Committee",
  "International Alert",
  "American Jewish World Service",
];

/**
 * Commanditaires et partenaires de recherche.
 *
 * Les logos défilent en boucle continue : la liste est triplée et le ruban
 * se décale d'un tiers, de sorte que la reprise est invisible. Le défilement
 * s'interrompt au survol et s'annule si la personne demande moins
 * d'animations.
 */
export default function AboutReferences() {
  const t = useTranslations("AboutPage.references");

  return (
    <section className="py-24 lg:py-32 bg-card/30 border-y border-border/10 overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl mb-14 lg:mb-16">
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE }}
            className="block text-primary font-bold text-xs uppercase tracking-[0.3em] mb-4"
          >
            {t("badge")}
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
            className="text-3xl md:text-5xl font-serif font-bold text-foreground"
          >
            {t("title")}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
            className="mt-5 text-base text-muted-foreground font-light leading-relaxed"
          >
            {t("desc")}
          </motion.p>
        </div>
      </div>

      {/* Ruban de logos */}
      <div className="relative">
        {/* Fondus latéraux, pour que le ruban ne soit pas coupé net */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-card/80 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-card/80 to-transparent" />

        <div className="about-logos flex w-max items-center gap-12 lg:gap-20 py-4">
          {[0, 1, 2].map((copy) => (
            <div key={copy} className="flex items-center gap-12 lg:gap-20" aria-hidden={copy > 0}>
              {LOGOS.map((logo) => (
                <div key={`${copy}-${logo.file}`} className="relative h-12 lg:h-16 w-auto shrink-0">
                  <Image
                    src={`/images/partenaires/${logo.file}`}
                    alt={copy === 0 ? logo.label : ""}
                    width={220}
                    height={64}
                    className="h-12 lg:h-16 w-auto object-contain opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Institutions sans logo disponible */}
      <div className="container mx-auto px-6">
        <ul className="mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t border-border/40 pt-8">
          {WITHOUT_LOGO.map((name) => (
            <li key={name} className="text-[13px] text-muted-foreground/80">
              {name}
            </li>
          ))}
        </ul>
      </div>

      <style jsx>{`
        .about-logos {
          animation: about-logos-scroll 55s linear infinite;
        }
        .about-logos:hover {
          animation-play-state: paused;
        }
        @keyframes about-logos-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-33.333%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .about-logos { animation: none; }
        }
      `}</style>
    </section>
  );
}
