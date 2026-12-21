"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { m as motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import WaveDivider from "@/components/shared/WaveDivider";

export interface HeroSlide {
  kicker: string;
  title: string; // le mot entre <span> est mis en valeur
  desc: string;
}

interface Cta {
  label: string;
  href: string;
}

interface Props {
  /** Une image fixe par message. */
  images: string[];
  slides: HeroSlide[];
  primaryCta?: Cta;
  secondaryCta?: Cta;
  prevLabel: string;
  nextLabel: string;
  /** Hauteur de la bannière (classes Tailwind). */
  heightClass?: string;
  intervalMs?: number;
  /** Vague en bas de la bannière, pour la fondre dans la page. */
  wave?: boolean;
  /** Marge basse du contenu (classes Tailwind), pour laisser de la place à ce qui chevauche la vague. */
  contentPaddingClass?: string;
}

const EASE = [0.16, 1, 0.3, 1] as const;

/** Bannière d'en-tête : images fixes en carrousel, message qui change à chaque image. */
export default function PageHeroCarousel({
  images,
  slides,
  primaryCta,
  secondaryCta,
  prevLabel,
  nextLabel,
  heightClass = "min-h-[640px] h-[88vh] max-h-[900px]",
  intervalMs = 7000,
  wave = false,
  contentPaddingClass,
}: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = images.length;

  const go = (dir: 1 | -1) => setIndex((i) => (i + dir + count) % count);

  useEffect(() => {
    if (paused || count < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), intervalMs);
    return () => clearInterval(id);
  }, [paused, count, intervalMs]);

  const slide = slides[index] ?? slides[0];

  return (
    <section
      className={`relative isolate flex w-full items-end overflow-hidden bg-[#08150E] pt-28 ${heightClass}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: EASE }}
          className="absolute inset-0 -z-10"
        >
          <Image
            src={images[index]}
            alt=""
            fill
            priority={index === 0}
            sizes="100vw"
            className="object-cover"
          />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/25" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/60 via-black/15 to-transparent" />
      {/* Flou progressif derrière le texte : la photo reste nette ailleurs, mais les écrits se lisent sur n'importe quelle image */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 backdrop-blur-[10px] [-webkit-mask-image:radial-gradient(ellipse_75%_85%_at_18%_82%,#000_25%,transparent_78%)] [mask-image:radial-gradient(ellipse_75%_85%_at_18%_82%,#000_25%,transparent_78%)]"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_80%_at_18%_82%,rgba(0,0,0,0.5),transparent_70%)]" />

      <div className={`container mx-auto px-6 lg:px-12 ${contentPaddingClass ?? (wave ? "pb-24 lg:pb-36" : "pb-16 lg:pb-24")}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="max-w-3xl"
            aria-live="polite"
          >
            <span className="mb-6 inline-block rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-white backdrop-blur-md">
              {slide.kicker}
            </span>
            <h1
              className="text-balance text-4xl font-serif font-bold leading-[1.05] tracking-tight text-white md:text-6xl lg:text-7xl"
              dangerouslySetInnerHTML={{
                __html: slide.title.replace("<span>", '<span class="text-green-400 italic font-normal">'),
              }}
            />
            <p className="mt-6 max-w-2xl text-base font-light leading-relaxed text-white/80 md:text-lg">
              {slide.desc}
            </p>

            {(primaryCta || secondaryCta) && (
              <div className="mt-10 flex flex-wrap items-center gap-4">
                {primaryCta && (
                  <a
                    href={primaryCta.href}
                    className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.15em] text-primary-foreground shadow-lg shadow-black/30 transition-all hover:-translate-y-0.5"
                  >
                    {primaryCta.label}
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </a>
                )}
                {secondaryCta && (
                  <a
                    href={secondaryCta.href}
                    className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-md transition-colors hover:bg-white/20"
                  >
                    {secondaryCta.label}
                  </a>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {count > 1 && (
          <div className="mt-12 flex items-center gap-6">
            <div className="flex items-center gap-2" role="tablist">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`${i + 1} / ${count}`}
                  onClick={() => setIndex(i)}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    i === index ? "w-12 bg-white" : "w-5 bg-white/40 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={prevLabel}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/25"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={nextLabel}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/25"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
      {wave && <WaveDivider position="bottom" className="z-10 text-background" />}
    </section>
  );
}
