"use client";

import React, { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import { Link } from "@/navigation";
import { useTranslations } from "next-intl";
import { getReadingTime } from "@/lib/reading-time";
import { EditorialItem } from "@/types/editorial";

const INTERVAL_MS = 7000;
const FALLBACK_IMAGE = "/images/hero/bureauCredda.jpg";

const GAP = 24; // px entre deux cartes

/** Position d'une carte par rapport à la carte active : ..., -1, 0, 1, ... (en boucle). */
function offsetOf(i: number, active: number, count: number) {
  const half = Math.floor(count / 2);
  return ((i - active + count + half) % count) - half;
}

/**
 * Carrousel des publications les plus récentes.
 *
 * La carte active est entière, au centre ; ses voisines dépassent à moitié de
 * chaque côté et glissent quand la suivante prend la place. Le défilement est
 * automatique, s'interrompt au survol comme au focus clavier, et ne démarre
 * pas lorsque la personne a demandé à réduire les animations. Un clic sur une
 * carte voisine la ramène au centre ; un bouton arrête le défilement.
 */
export default function LatestPublicationsCarousel({
  items,
  locale,
}: {
  items: EditorialItem[];
  locale: string;
}) {
  const t = useTranslations("PublicationsPage");
  const tRead = useTranslations("ResearchDetailPage");
  const reduceMotion = useReducedMotion();

  // `prev` sert à repérer la carte qui « fait le tour » : elle se replace sans glisser.
  const [pos, setPos] = useState({ index: 0, prev: 0 });
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);

  const count = items.length;
  const { index, prev } = pos;
  const goTo = (i: number) =>
    setPos((p) => ({ prev: p.index, index: ((i % count) + count) % count }));

  useEffect(() => {
    if (count <= 1 || paused || stopped || reduceMotion) return;
    const timer = window.setInterval(
      () => setPos((p) => ({ prev: p.index, index: (p.index + 1) % count })),
      INTERVAL_MS
    );
    return () => window.clearInterval(timer);
  }, [count, paused, stopped, reduceMotion]);

  if (count === 0) return null;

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
      {/* Piste : toutes les cartes dans la même cellule, décalées selon leur rang */}
      <div className="grid justify-center overflow-hidden py-6">
        {items.map((item, i) => {
          const offset = offsetOf(i, index, count);
          const wraps = Math.abs(offset - offsetOf(i, prev, count)) > 1;
          const active = offset === 0;
          return (
            <article
              key={item.id}
              aria-hidden={!active}
              inert={!active}
              onClick={!active ? () => goTo(i) : undefined}
              style={{
                gridArea: "1 / 1",
                transform: `translateX(calc(${offset} * (100% + ${GAP}px))) scale(${active ? 1 : 0.94})`,
                opacity: Math.abs(offset) > 1 ? 0 : active ? 1 : 0.55,
                transition: wraps || reduceMotion
                  ? "none"
                  : "transform 700ms cubic-bezier(0.16,1,0.3,1), opacity 700ms ease",
                cursor: active ? "auto" : "pointer",
              }}
              className="w-[76vw] sm:w-[72vw] lg:w-[860px] xl:w-[920px] overflow-hidden rounded-[2rem] border border-border/50 bg-card text-foreground shadow-xl shadow-black/5 dark:shadow-black/30"
            >
              <div className="grid h-full grid-cols-1 md:grid-cols-[minmax(0,40%)_1fr] gap-0 p-3 md:p-4">
                {/* Visuel */}
                <div className="relative aspect-square overflow-hidden rounded-[1.5rem] bg-muted/40">
                  <SafeImage
                    src={item.coverImage}
                    fallbackSrc={FALLBACK_IMAGE}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 76vw, 370px"
                    className="object-cover"
                    priority={i === 0}
                  />
                  {item.category && (
                    <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-white backdrop-blur-md">
                      {item.category}
                    </span>
                  )}
                </div>

                {/* Propos */}
                <div className="flex flex-col justify-center px-2 py-6 md:px-8 md:py-6">
                  <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground/60">
                    {formatDate(item.createdAt)}
                    {item.content ? ` · ${tRead("readingTime", { time: getReadingTime(item.content) })}` : ""}
                  </p>

                  <h3 className="mt-3 text-2xl lg:text-3xl font-serif font-bold leading-tight">
                    {item.title}
                  </h3>

                  {item.excerpt && (
                    <p className="mt-4 text-sm font-light leading-relaxed line-clamp-4 text-muted-foreground">
                      {item.excerpt}
                    </p>
                  )}

                  <div className="mt-7">
                    <Link
                      href={`/publications/${item.id}`}
                      className="group/read inline-flex items-center gap-3 rounded-full bg-primary px-5 py-3 text-xs font-bold uppercase tracking-[0.15em] text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {t("explorer.readMore")}
                      <ArrowUpRight size={15} className="transition-transform duration-300 group-hover/read:rotate-45" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Repères et commande d'arrêt */}
      {count > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4">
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
