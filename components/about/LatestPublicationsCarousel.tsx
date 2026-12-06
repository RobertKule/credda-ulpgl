"use client";

import React, { useCallback, useEffect, useState } from "react";
import { m as motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import { Link } from "@/navigation";
import { useTranslations } from "next-intl";
import { EditorialItem } from "@/types/editorial";

const EASE = [0.16, 1, 0.3, 1] as const;
const INTERVAL_MS = 7000;
const FALLBACK_IMAGE = "/images/hero/bureauCredda.jpg";

/**
 * Carrousel des publications les plus récentes.
 *
 * Une carte horizontale à la fois : le visuel à gauche, le propos à droite.
 * Le défilement est automatique, s'interrompt au survol comme au focus
 * clavier, et ne démarre pas lorsque la personne a demandé à réduire les
 * animations. Un bouton permet de l'arrêter à tout moment.
 */
export default function LatestPublicationsCarousel({
  items,
  locale,
}: {
  items: EditorialItem[];
  locale: string;
}) {
  const t = useTranslations("PublicationsPage");
  const reduceMotion = useReducedMotion();

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);

  const count = items.length;
  const goTo = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (count <= 1 || paused || stopped || reduceMotion) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [count, paused, stopped, reduceMotion]);

  if (count === 0) return null;

  const current = items[index];

  const formatDate = (date: Date) =>
    new Date(date).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carrousel"
      aria-label={t("explorer.latest")}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <AnimatePresence mode="wait">
        <motion.article
          key={current.id}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="overflow-hidden rounded-[2rem] border border-border/50 bg-card text-foreground shadow-xl shadow-black/5 dark:shadow-black/30"
        >
          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,40%)_1fr] gap-0 p-3 md:p-4">
            {/* Visuel */}
            <div className="relative aspect-square overflow-hidden rounded-[1.5rem] bg-muted/40">
              <Image
                src={current.coverImage || FALLBACK_IMAGE}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 44vw"
                className="object-cover"
                priority={index === 0}
              />
              {current.category && (
                <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-white backdrop-blur-md">
                  {current.category}
                </span>
              )}
            </div>

            {/* Propos */}
            <div className="flex flex-col justify-center px-2 py-6 md:px-8 md:py-6">
              <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/60">
                {formatDate(current.createdAt)}
              </p>

              <h3 className="mt-3 text-2xl lg:text-3xl font-serif font-bold leading-tight">
                {current.title}
              </h3>

              {current.excerpt && (
                <p className="mt-4 text-sm font-light leading-relaxed line-clamp-4 text-muted-foreground">
                  {current.excerpt}
                </p>
              )}

              <div className="mt-7">
                <Link
                  href={`/publications/${current.id}`}
                  className="group/read inline-flex items-center gap-3 rounded-full bg-primary px-5 py-3 text-xs font-bold uppercase tracking-[0.15em] text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {t("explorer.readMore")}
                  <ArrowUpRight size={15} className="transition-transform duration-300 group-hover/read:rotate-45" />
                </Link>
              </div>
            </div>
          </div>
        </motion.article>
      </AnimatePresence>

      {/* Repères et commande d'arrêt */}
      {count > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <div className="flex items-center gap-2">
            {items.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`${i + 1} / ${count}`}
                aria-current={i === index}
                className={`h-2 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  i === index ? "w-6 bg-primary" : "w-2 bg-primary/25 hover:bg-primary/50"
                }`}
              />
            ))}
          </div>

          {!reduceMotion && (
            <button
              type="button"
              onClick={() => setStopped((v) => !v)}
              aria-label={stopped ? t("explorer.play") : t("explorer.pause")}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border/60 text-muted-foreground/70 transition-colors hover:border-primary/50 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {stopped ? <Play size={13} /> : <Pause size={13} />}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
