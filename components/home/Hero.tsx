"use client";

import { m as motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "@/navigation";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";

// Import direct, et non plus dynamique avec ssr: false. Le carousel fait
// partie du contenu au-dessus de la ligne de flottaison : il doit figurer
// dans le HTML initial, sans quoi l'attribut priority de la premiere image
// n'a aucun effet et le plus grand element de la page attend le JavaScript.
import HeroCarousel from "@/components/home/HeroCarousel";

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

export default function Hero() {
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

  const longestWord = titleWords.reduce(
    (a: string, b: string) => (a.length >= b.length ? a : b),
    ""
  );

  return (
    <section className="relative min-h-[90dvh] lg:min-h-screen w-full flex flex-col justify-end overflow-hidden pt-32 lg:pt-36 group">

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
          <div className="flex items-center gap-3 md:gap-4 bg-background/85 backdrop-blur-xl p-3 md:p-4 rounded-md border border-border/60 shadow-lg">
            <div className="relative w-10 h-10 md:w-12 md:h-12">
              <Image src="/logocredda.png" alt="CREDDA" fill sizes="48px" className="object-contain" />
            </div>
            <div className="w-px h-6 md:h-8 bg-border" />
            <div className="relative w-10 h-10 md:w-12 md:h-12">
              <Image src="/logoulpgl.webp" alt="ULPGL" fill sizes="48px" className="object-contain" />
            </div>
            <div className="ml-1 md:ml-2 flex flex-col">
              <span className="text-foreground text-base md:text-lg font-bold leading-none tracking-tight">CREDDA</span>
              <span className="text-muted-foreground text-[11px] font-medium uppercase tracking-wider">ULPGL GOMA</span>
            </div>
          </div>
        </motion.div>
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
              {t("hero.badge")}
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
          <div className="flex flex-col sm:flex-row sm:w-fit gap-3">
            <Link
              href="/publications"
              className="bg-primary text-primary-foreground px-6 py-3 whitespace-nowrap rounded-md text-[13px] font-bold hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 transition-all flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              {t("hero.discover")}
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </Link>

            <Link
              href="/about"
              className="bg-muted hover:bg-muted/80 text-foreground px-6 py-3 whitespace-nowrap rounded-md text-[13px] font-bold border border-border transition-all flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              {t("cta.about")}
            </Link>
          </div>
        </div>

        <div className="absolute bottom-0 right-0 w-32 h-32 bg-primary/20 blur-[60px] rounded-full translate-y-1/2 translate-x-1/2 pointer-events-none" />
      </motion.div>
    </section>
  );
}
