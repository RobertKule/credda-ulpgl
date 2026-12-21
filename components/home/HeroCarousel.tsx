"use client";

import React, { useCallback, useEffect, useState } from "react";
import { m as motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/**
 * Les douze photographies du Hero, inchangées.
 *
 * `position` ajuste le cadrage via object-position, sans recadrer le fichier :
 * utile quand le sujet n'est pas au centre.
 */
export interface HeroSlide {
  src: string;
  position?: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  { src: "/images/hero/bureauCredda.jpg", position: "center" },
  { src: "/images/hero/especedeCredda.jpg", position: "center" },
  { src: "/images/hero/foret.jpg", position: "center" },
  { src: "/images/hero/foretCredda.jpg", position: "center" },
  { src: "/images/hero/onSiteCredda.jpeg", position: "center" },
  { src: "/images/hero/profKenedyHero.jpeg", position: "center top" },
  { src: "/images/hero/profKenedyHero2.jpeg", position: "center top" },
  { src: "/images/hero/profKenedyWithEtudiant2.jpeg", position: "center top" },
  { src: "/images/hero/profKenedyWithEtudiant3.jpeg", position: "center top" },
  { src: "/images/hero/profKenedyWithEtudiant6.jpeg", position: "center top" },
  { src: "/images/hero/seanceCredda.jpg", position: "center" },
  { src: "/images/hero/surlaClinique.jpg", position: "center" },
];

const SLIDE_DURATION_MS = 6000;

export default function HeroCarousel() {
  const t = useTranslations("HomePage.hero");
  const prefersReducedMotion = useReducedMotion();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const total = HERO_SLIDES.length;
  const slide = HERO_SLIDES[currentIndex];
  const nextIndex = (currentIndex + 1) % total;

  const goTo = useCallback((index: number) => {
    setCurrentIndex(((index % total) + total) % total);
  }, [total]);

  const nextSlide = useCallback(() => setCurrentIndex((p) => (p + 1) % total), [total]);
  const prevSlide = useCallback(() => setCurrentIndex((p) => (p - 1 + total) % total), [total]);

  // Défilement automatique : suspendu au survol, à la demande, et désactivé
  // lorsque le système demande un mouvement réduit.
  const autoplayActive = !isHovered && !isPaused && !prefersReducedMotion;

  useEffect(() => {
    if (!autoplayActive) return;
    const timer = setInterval(nextSlide, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [autoplayActive, nextSlide]);

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); nextSlide(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); prevSlide(); }
  }, [nextSlide, prevSlide]);

  const altFor = (i: number) => t("slide_alt", { index: i + 1, total });

  return (
    <div
      role="region"
      aria-roledescription="carrousel"
      aria-label={t("badge", { year: new Date().getFullYear() })}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="absolute inset-0 w-full h-full overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70"
    >
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 1.2, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full"
          style={{ zIndex: 1 }}
        >
          {/* Ken Burns calé sur la durée du slide, neutralisé en mouvement réduit */}
          <motion.div
            initial={{ scale: prefersReducedMotion ? 1 : 1.08 }}
            animate={{ scale: 1 }}
            transition={{ duration: prefersReducedMotion ? 0 : SLIDE_DURATION_MS / 1000, ease: "linear" }}
            className="absolute inset-0 w-full h-full"
          >
            <Image
              src={slide.src}
              alt={altFor(currentIndex)}
              fill
              priority={currentIndex === 0}
              className="object-cover"
              style={{ objectPosition: slide.position ?? "center" }}
              sizes="100vw"
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Préchargement discret du slide suivant : supprime la latence a chaque transition */}
      <div aria-hidden className="absolute w-px h-px opacity-0 pointer-events-none overflow-hidden">
        <Image src={HERO_SLIDES[nextIndex].src} alt="" width={16} height={16} sizes="16px" />
      </div>

      {/* Annonce du changement de slide pour les lecteurs d'écran */}
      <p aria-live="polite" aria-atomic className="sr-only">
        {currentIndex + 1} / {total}
      </p>

      {/* Flèches : toujours visibles, plus marquées au survol */}
      <div className="absolute inset-x-3 sm:inset-x-6 top-1/2 -translate-y-1/2 z-[30] flex justify-between pointer-events-none">
        <button
          type="button"
          onClick={prevSlide}
          className="p-3 sm:p-4 rounded-full bg-black/35 hover:bg-black/60 backdrop-blur-md border border-white/25 text-white pointer-events-auto transition-all active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label={t("prev_slide")}
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          className="p-3 sm:p-4 rounded-full bg-black/35 hover:bg-black/60 backdrop-blur-md border border-white/25 text-white pointer-events-auto transition-all active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label={t("next_slide")}
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      </div>

      {/* Commandes basses. Compteur et barre de progression sur petit écran,
          pastilles à partir de md : douze pastilles à zone tactile de 44 px
          débordaient d'un écran de téléphone. */}
      <div className="absolute bottom-6 sm:bottom-10 lg:bottom-32 left-1/2 lg:left-[40%] -translate-x-1/2 z-[30] flex items-center gap-4">
        <button
          type="button"
          onClick={() => setIsPaused((p) => !p)}
          className="w-9 h-9 flex items-center justify-center rounded-full bg-black/35 hover:bg-black/60 backdrop-blur-md border border-white/25 text-white transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label={isPaused ? t("play_slides") : t("pause_slides")}
        >
          {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        </button>

        <div className="flex items-center gap-3 md:hidden">
          <span className="text-white text-xs font-bold tabular-nums tracking-wider drop-shadow">
            {String(currentIndex + 1).padStart(2, "0")} / {total}
          </span>
          <div className="w-24 h-1 rounded-full bg-white/30 overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-500"
              style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
            />
          </div>
        </div>

        <div className="hidden md:flex gap-1.5">
          {HERO_SLIDES.map((_, index) => (
            <button
              type="button"
              key={index}
              onClick={() => goTo(index)}
              className="w-6 h-11 flex items-center justify-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
              aria-label={`${index + 1} / ${total}`}
              aria-current={currentIndex === index ? "true" : undefined}
            >
              <div
                className={cn(
                  "h-1.5 rounded-full transition-all duration-700",
                  currentIndex === index
                    ? "w-8 bg-primary shadow-md shadow-primary/40"
                    : "w-2 bg-white/80 group-hover:bg-white"
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
