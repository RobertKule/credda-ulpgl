"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { m as motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/navigation";

export interface LoginSlide {
  id: string;
  slug: string | null;
  title: string;
  image: string;
  date: string | null;
}

const FALLBACK: LoginSlide = {
  id: "fallback",
  slug: null,
  title: "Centre de Recherche et de Documentation en Droit et Droits de l'Homme en Afrique",
  image: "/images/home/cta.jpg",
  date: null,
};

const INTERVAL_MS = 6000;

export default function LoginShowcase({
  slides,
  locale,
}: {
  slides: LoginSlide[];
  locale: string;
}) {
  const items = slides.length > 0 ? slides : [FALLBACK];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i + dir + items.length) % items.length),
    [items.length]
  );

  useEffect(() => {
    if (paused || items.length < 2) return;
    const id = setInterval(() => go(1), INTERVAL_MS);
    return () => clearInterval(id);
  }, [paused, items.length, go]);

  const current = items[index];
  const dateLabel = current.date
    ? new Date(current.date).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })
    : null;

  return (
    <div
      className="relative h-full w-full overflow-hidden rounded-[2rem] bg-primary/20"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={current.image}
            alt=""
            fill
            sizes="(max-width: 1024px) 0px, 50vw"
            priority={index === 0}
            className="object-cover"
          />
        </motion.div>
      </AnimatePresence>

      {/* Voile pour la lisibilité du texte */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

      {/* Étiquette */}
      <div className="absolute top-7 left-7 right-7 flex items-center justify-between">
        <span className="rounded-full border border-white/25 bg-black/30 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-white backdrop-blur-md">
          {slides.length > 0 ? "À la une" : "CREDDA • ULPGL"}
        </span>
        {items.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Publication précédente"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Publication suivante"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Légende */}
      <div className="absolute bottom-0 left-0 right-0 p-8 lg:p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5 }}
          >
            {dateLabel && (
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/70">
                {dateLabel}
              </p>
            )}
            <h2 className="max-w-xl text-2xl font-serif font-bold leading-tight text-white lg:text-3xl line-clamp-3 text-balance">
              {current.title}
            </h2>
            {current.slug && (
              <Link
                href={`/publications/${current.slug}`}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2.5 text-[11px] font-bold uppercase tracking-widest text-white backdrop-blur-md transition-colors hover:bg-white/25"
              >
                Lire la publication
                <ArrowUpRight size={14} />
              </Link>
            )}
          </motion.div>
        </AnimatePresence>

        {items.length > 1 && (
          <div className="mt-8 flex items-center gap-2" role="tablist" aria-label="Publications récentes">
            {items.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Publication ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  i === index ? "w-10 bg-white" : "w-4 bg-white/40 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
