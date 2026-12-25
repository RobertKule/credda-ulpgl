"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { m as motion, useScroll, useSpring, useTransform } from "framer-motion";
import { Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { PRESENTATION_VIDEO_ID } from "@/lib/presentation-video";

/**
 * Film de présentation. Seule l'image s'affiche au départ : le lecteur YouTube
 * (plus d'un mégaoctet) n'est chargé que si la personne appuie sur lecture.
 */
export default function FilmSection() {
  const t = useTranslations("AboutPage");
  const v = useTranslations("HomePage.video");
  const reduce = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, mass: 0.4 });
  const scale = useTransform(progress, [0, 1], [0.78, 1]);
  const imageScale = useTransform(progress, [0, 1], [1.25, 1]);

  return (
    <section id="film" aria-labelledby="film-titre" className="relative overflow-hidden bg-[#07150C] px-4 py-20 text-white sm:px-6 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col gap-3 lg:mb-14 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <h2 id="film-titre" className="font-serif text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">{t("q.film.question")}</h2>
          <p className="max-w-sm text-base leading-relaxed text-white/80 lg:text-lg">{t("q.film.answer")}</p>
        </div>

        <motion.div ref={ref} style={reduce ? undefined : { scale }} className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
          {playing ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${PRESENTATION_VIDEO_ID}?autoplay=1&rel=0`}
              title={t("film.title")}
              allow="autoplay; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 h-full w-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 h-full w-full focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-white"
            >
              <motion.span style={reduce ? undefined : { scale: imageScale }} className="absolute inset-0 block">
                <Image
                  src={`https://img.youtube.com/vi/${PRESENTATION_VIDEO_ID}/maxresdefault.jpg`}
                  alt=""
                  fill
                  sizes="(max-width: 1200px) 100vw, 1152px"
                  className="object-cover"
                />
              </motion.span>
              <span aria-hidden className="absolute inset-0 bg-black/30 transition-colors duration-500 group-hover:bg-black/15" />
              <span className="absolute bottom-4 left-4 flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 text-sm font-bold text-green-950 sm:bottom-8 sm:left-8 sm:text-base">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white transition-transform duration-500 group-hover:scale-110">
                  <Play className="h-5 w-5 translate-x-0.5 fill-current" aria-hidden />
                </span>
                {v("watch")}
              </span>
            </button>
          )}
        </motion.div>
      </div>
    </section>
  );
}
