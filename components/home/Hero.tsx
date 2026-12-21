"use client";

import { m as motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "@/navigation";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";

// Import direct, et non plus dynamique avec ssr: false. Le carousel fait
// partie du contenu au-dessus de la ligne de flottaison : il doit figurer
// dans le HTML initial, sans quoi l'attribut priority de la premiere image
// n'a aucun effet et le plus grand element de la page attend le JavaScript.
import HeroCarousel from "@/components/home/HeroCarousel";
import IdentityCard from "@/components/home/IdentityCard";

const WORD_ROTATION_MS = 6000;

/**
 * Bord superieur en vague du panneau de contenu.
 *
 * Le panneau etait un rectangle opaque qui masquait toute la moitie basse de
 * chaque photographie. Le masque ci-dessous decoupe son bord haut en vague :
 * la bande du haut suit la courbe, le reste du panneau est plein. Comme c'est
 * un masque CSS et non un calque de couleur, le fond translucide et le flou
 * d'arriere-plan sont decoupes avec lui, sans raccord visible.
 *
 * La courbe monte de la gauche vers la droite : le bord gauche est plus bas
 * que le bord droit, ce qui degage davantage la photographie a gauche.
 */
const WAVE_HEIGHT_PX = 52;
const WAVE_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 52" preserveAspectRatio="none">` +
      `<path fill="#fff" d="M0 46 C 46 51 84 34 134 29 C 184 24 214 34 264 25 C 314 16 352 8 400 4 L400 52 L0 52 Z"/>` +
      `</svg>`
  );

const waveMask: React.CSSProperties = {
  WebkitMaskImage: `url("${WAVE_SVG}"), linear-gradient(#000, #000)`,
  maskImage: `url("${WAVE_SVG}"), linear-gradient(#000, #000)`,
  WebkitMaskSize: `100% ${WAVE_HEIGHT_PX}px, 100% calc(100% - ${WAVE_HEIGHT_PX - 1}px)`,
  maskSize: `100% ${WAVE_HEIGHT_PX}px, 100% calc(100% - ${WAVE_HEIGHT_PX - 1}px)`,
  WebkitMaskPosition: "top center, bottom center",
  maskPosition: "top center, bottom center",
  WebkitMaskRepeat: "no-repeat, no-repeat",
  maskRepeat: "no-repeat, no-repeat",
};

/** Publication mise en avant dans le panneau : un lien concret à lire. */
export interface HeroLatest {
  href: string;
  title: string;
  image?: string | null;
  date?: string;
}

/** Identifiant de la section qui suit le hero, cible du bouton de défilement. */
export const AFTER_HERO_ID = "apres-hero";

export default function Hero({ latest }: { latest?: HeroLatest | null }) {
  const t = useTranslations("HomePage");
  const prefersReducedMotion = useReducedMotion();

  const titleWords: string[] = t.raw("hero.title_carousel") || ["Excellence"];
  const [titleWordIndex, setTitleWordIndex] = useState(0);

  // Rotation du mot du titre. Remplace l'ancien effet machine a ecrire, qui
  // retapait un mot lettre par lettre toutes les 4,5 secondes : le titre de
  // niveau 1 n'etait jamais stable, ni pour l'oeil ni pour un lecteur d'ecran.
  // Desactivee lorsque le systeme demande un mouvement reduit.
  useEffect(() => {
    if (prefersReducedMotion || titleWords.length < 2) return;
    const interval = setInterval(() => {
      setTitleWordIndex((p) => (p + 1) % titleWords.length);
    }, WORD_ROTATION_MS);
    return () => clearInterval(interval);
  }, [titleWords.length, prefersReducedMotion]);

  const scrollToContent = () => {
    document
      .getElementById(AFTER_HERO_ID)
      ?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  };

  const longestWord = titleWords.reduce(
    (a: string, b: string) => (a.length >= b.length ? a : b),
    ""
  );

  return (
    <section className="relative min-h-[90dvh] lg:min-h-[calc(100dvh-121px)] w-full flex flex-col justify-end overflow-hidden pt-32 lg:pt-36 group">

      {/* COUCHE PHOTOGRAPHIQUE */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <HeroCarousel />

        {/* Voile sombre */}
        <div className="absolute inset-0 bg-black/35 z-[4] pointer-events-none" />

        {/* Trame institutionnelle */}
        <div
          className="absolute inset-0 opacity-[0.10] z-[5] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
            backgroundSize: "100px 100px",
          }}
        />

        {/* Degrade bas, qui garantit le contraste du texte sur n'importe quelle photographie */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent z-[6] pointer-events-none" />
      </div>

      {/* IDENTITE INSTITUTIONNELLE, ancree en bas a gauche et au-dessus du panneau */}
      <div className="relative z-20 container mx-auto px-6 w-full flex items-end flex-grow pb-6 lg:pb-14 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-6 pointer-events-auto scale-90 sm:scale-100 origin-left"
        >
          <IdentityCard data-hero-card />
        </motion.div>
      </div>

      {/* BOUTON DE DÉFILEMENT : indique qu'il y a du contenu plus bas */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 hidden justify-center lg:flex">
        <button
          type="button"
          onClick={scrollToContent}
          aria-label={t("hero.scroll")}
          className="group/scroll pointer-events-auto flex flex-col items-center gap-2 text-white focus:outline-none"
        >
          <span className="rounded-full bg-black/35 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.25em] opacity-90 backdrop-blur-md transition-opacity group-hover/scroll:opacity-100">
            {t("hero.scroll")}
          </span>
          <motion.span
            animate={prefersReducedMotion ? undefined : { y: [0, 7, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/15 shadow-lg shadow-black/30 backdrop-blur-md transition-colors group-hover/scroll:bg-primary group-hover/scroll:border-primary group-focus-visible/scroll:ring-4 group-focus-visible/scroll:ring-white/60"
          >
            <ChevronDown className="h-6 w-6" strokeWidth={2.25} />
          </motion.span>
        </button>
      </div>

      {/* PANNEAU DE CONTENU
          Colle au coin bas droit du Hero : bottom 0 et right 0, sans marge ni
          arrondi de ce cote, pour se marier exactement a l'angle de la section.
          Sur petit ecran il occupe toute la largeur, toujours au ras du bas. */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={waveMask}
        className="relative z-30 w-full self-end bg-background/85 backdrop-blur-2xl
                   rounded-tl-[3.5rem]
                   lg:absolute lg:bottom-0 lg:right-0 lg:w-[30rem] xl:w-[34rem]
                   pointer-events-auto group/card"
      >
        <div className="relative z-10 px-7 md:px-9 pb-6 md:pb-7 pt-14 md:pt-16">
          {/* ETIQUETTE */}
          <div className="inline-flex items-center gap-2 bg-primary/15 px-3 py-1 md:px-4 md:py-1.5 rounded-full border border-primary/30 mb-3 md:mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span className="text-foreground text-[11px] font-bold uppercase tracking-widest">
              {t("hero.badge", { year: new Date().getFullYear() })}
            </span>
          </div>

          {/* TITRE */}
          <h1 className="font-serif text-2xl md:text-[1.75rem] lg:text-[1.9rem] font-black leading-[1.12] text-foreground mb-2 md:mb-3">
            <span>{t("hero.title_prefix")}</span>{" "}
            {/*
              Le mot invisible reserve la place du plus long de la liste :
              la rotation ne provoque donc aucun deplacement de mise en page.
            */}
            <span className="text-primary inline-grid align-top max-w-full">
              <span
                aria-hidden
                className="invisible select-none pointer-events-none col-start-1 row-start-1 break-words"
              >
                {longestWord}
              </span>
              <span className="col-start-1 row-start-1 break-words">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={titleWordIndex}
                    initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -6 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: "easeOut" }}
                  >
                    {titleWords[titleWordIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </span>
          </h1>

          {/* ACCROCHE */}
          <p className="text-muted-foreground font-medium text-[13px] md:text-sm mb-4 md:mb-5 leading-relaxed max-w-2xl">
            {t("hero.institutional_description")}
          </p>

          {/* ACTIONS */}
          <div className="flex flex-col sm:flex-row sm:w-fit sm:items-center gap-3 sm:gap-5">
            <Link
              href="/publications"
              className="group/cta bg-primary text-primary-foreground px-6 py-3.5 whitespace-nowrap rounded-md text-[13px] font-bold shadow-lg shadow-primary/25 hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/35 transition-all flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              {t("hero.discover")}
              <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
            </Link>

            <Link
              href="/about"
              className="group/more inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-1 py-2 text-[13px] font-bold text-foreground underline-offset-4 hover:text-primary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {t("cta.about")}
              <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover/more:translate-x-1" />
            </Link>
          </div>

          {/* À LIRE : une publication concrète, plutôt qu'un simple slogan */}
          {latest && (
            <Link
              href={latest.href}
              className="group/latest mt-5 flex items-center gap-4 rounded-xl border border-border/60 bg-card/70 p-3 transition-all hover:border-primary/50 hover:bg-card hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {latest.image && (
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <Image src={latest.image} alt="" fill sizes="56px" className="object-cover transition-transform duration-500 group-hover/latest:scale-110" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" aria-hidden />
                  {t("hero.latest")}
                  {latest.date && <span className="hidden font-medium normal-case tracking-normal text-muted-foreground sm:inline">· {latest.date}</span>}
                </span>
                <span className="mt-1 block line-clamp-2 font-serif text-sm font-bold leading-snug text-foreground transition-colors group-hover/latest:text-primary">
                  {latest.title}
                </span>
              </span>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-all group-hover/latest:bg-primary group-hover/latest:text-primary-foreground">
                <ArrowRight className="h-4 w-4 transition-transform group-hover/latest:translate-x-0.5" />
              </span>
            </Link>
          )}
        </div>

        <div className="absolute bottom-0 right-0 w-32 h-32 bg-primary/20 blur-[60px] rounded-full translate-y-1/2 translate-x-1/2 pointer-events-none" />
      </motion.div>
    </section>
  );
}
