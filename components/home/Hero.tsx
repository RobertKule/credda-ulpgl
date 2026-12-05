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
    <section className="relative min-h-[90dvh] lg:min-h-screen w-full flex flex-col items-center justify-end overflow-hidden pt-32 lg:pt-36 group">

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

      <div className="relative z-10 container mx-auto px-6 w-full flex flex-col justify-end flex-grow pb-20 sm:pb-24 lg:pb-28">

        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between w-full h-full gap-8 lg:gap-12">

          {/* IDENTITE INSTITUTIONNELLE */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-6 pointer-events-auto scale-90 sm:scale-100 origin-left"
          >
            <div className="flex items-center gap-3 md:gap-4 bg-background/85 backdrop-blur-xl p-3 md:p-4 rounded-2xl border border-border/60 shadow-lg">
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

          {/* PANNEAU DE CONTENU */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full lg:max-w-xl bg-background/85 backdrop-blur-2xl p-6 md:p-10 rounded-2xl border border-border/60 shadow-2xl pointer-events-auto relative overflow-hidden group/card"
          >
            <div className="relative z-10">
              {/* ETIQUETTE */}
              <div className="inline-flex items-center gap-2 bg-primary/15 px-3 py-1 md:px-4 md:py-1.5 rounded-full border border-primary/30 mb-4 md:mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                <span className="text-foreground text-[11px] font-bold uppercase tracking-widest">
                  {t("hero.badge")}
                </span>
              </div>

              {/* TITRE */}
              <h1 className="font-serif text-3xl md:text-5xl font-black leading-tight text-foreground mb-4 md:mb-6">
                <span>{t("hero.title_prefix")}</span>{" "}
                {/*
                  Le mot invisible reserve la place du plus long de la liste :
                  la rotation ne provoque donc aucun deplacement de mise en page.
                */}
                <span className="text-primary block relative">
                  <span aria-hidden className="invisible select-none pointer-events-none whitespace-pre-wrap">
                    {longestWord}
                  </span>
                  <span className="absolute inset-0 flex items-start">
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
              <p className="text-muted-foreground font-medium text-sm md:text-base mb-6 md:mb-8 max-w-lg leading-relaxed">
                {t("hero.institutional_description")}
              </p>

              {/* ACTIONS */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href="/publications"
                  className="flex-1 bg-primary text-primary-foreground px-4 py-3 rounded-xl text-sm font-bold hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 transition-all flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  {t("hero.discover")}
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </Link>

                <Link
                  href="/about"
                  className="flex-1 bg-muted hover:bg-muted/80 text-foreground px-4 py-3 rounded-xl text-sm font-bold border border-border transition-all flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  {t("cta.about")}
                </Link>
              </div>
            </div>

            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          </motion.div>

        </div>

      </div>
    </section>
  );
}
