"use client";

import { useState } from "react";
import { ArrowDown, Maximize2, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { TEXT_LINK } from "@/components/home/motion";
import Photo from "./Photo";
import PencilRing from "./PencilRing";
import s from "./contact.module.css";
import { categoryLabel, DEFAULT_RATIO, type Chosen, type ContactItem } from "./types";

const PER_ROW = 4;
const ROWS = 4;

/**
 * Ouverture de la page : la planche-contact de toute la médiathèque et, à côté,
 * le tirage de la vue entourée. Toucher une vue déplace le cercle et change le tirage.
 */
export default function ContactSheet({
  items,
  firstId,
  photoCount,
  seriesCount,
  videoCount,
  chosen,
  onOpen,
}: {
  items: ContactItem[];
  firstId: string | null;
  photoCount: number;
  seriesCount: number;
  videoCount: number;
  chosen: Chosen | null;
  onOpen: (item: ContactItem) => void;
}) {
  const t = useTranslations("MediaCenter");
  const frames = items.slice(0, PER_ROW * ROWS);
  const [picked, setPicked] = useState<string | null>(null);
  const print = frames.find((m) => m.id === (picked ?? firstId)) ?? frames[0];
  const rows = Array.from({ length: Math.ceil(frames.length / PER_ROW) }, (_, r) => frames.slice(r * PER_ROW, (r + 1) * PER_ROW));
  const isVideo = print?.type === "VIDEO";
  const ratio = print?.posterRatio ?? DEFAULT_RATIO;

  return (
    <header className="px-5 pb-20 pt-24 sm:pt-28 sm:px-8 lg:px-12 lg:pb-32 lg:pt-32 xl:px-16">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <h1 className="font-serif text-[clamp(2.75rem,6.1vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.035em] text-balance text-foreground lg:col-span-8">
          {t("hero.heading")}
        </h1>
        <div className="lg:col-span-4 lg:pb-2">
          <p className="max-w-[38ch] text-lg leading-relaxed text-foreground/80">{t("hero.lead")}</p>
          <p className="mt-5 flex flex-wrap gap-x-7 gap-y-3 text-foreground">
            {seriesCount > 0 && (
              <a href="#media-gallery" className={TEXT_LINK}>
                {t("hero.photos", { photos: photoCount, series: seriesCount })} <ArrowDown size={16} />
              </a>
            )}
            {videoCount > 0 && (
              <a href="#media-videos" className={TEXT_LINK}>
                {t("hero.videos", { count: videoCount })} <ArrowDown size={16} />
              </a>
            )}
          </p>
        </div>
      </div>

      {print && (
        <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-12">
          {/* Le tirage */}
          <figure className="lg:order-2 lg:col-span-7 [--ph:min(62svh,300px)] sm:[--ph:420px] lg:[--ph:clamp(380px,56svh,600px)]">
            <div className="flex h-[min(var(--ph),calc((100vw-2.5rem)/var(--pr)))] items-end lg:h-[var(--ph)]" style={{ "--pr": Math.min(ratio, 1.6) } as React.CSSProperties}>
              <button
                key={print.id}
                type="button"
                onClick={() => onOpen(print)}
                data-media-id={chosen?.place === "sheet" && chosen.id === print.id ? print.id : undefined}
                aria-label={isVideo ? t("video.watch_title", { title: print.title }) : t("strip.open_one", { title: print.title })}
                style={{ aspectRatio: ratio, width: `min(100%, calc(var(--ph) * ${ratio}))` }}
                className={`group relative block cursor-zoom-in overflow-hidden bg-[#0b120d] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary dark:focus-visible:outline-[#86EFAC] ${picked ? s.develop : ""}`}
              >
                {print.poster && <Photo key={print.poster} src={print.poster} alt="" first sizes="(max-width: 1023px) 100vw, 56vw" />}
                <span className="absolute bottom-0 right-0 flex h-12 w-12 items-center justify-center bg-[#0b120d] text-white transition-colors group-hover:bg-primary">
                  {isVideo ? <Play size={18} className="fill-current" /> : <Maximize2 size={18} />}
                </span>
              </button>
            </div>
            <figcaption aria-live="polite" className="mt-5 max-w-[62ch]">
              <p className="line-clamp-3 min-h-[2lh] font-serif text-xl leading-snug text-foreground lg:text-2xl">{print.title}</p>
              <p className="mt-2 text-base text-foreground/75">
                {categoryLabel(print.category, t)}, {isVideo ? t("video.one") : t("strip.photos", { count: print.files.length })}
              </p>
            </figcaption>
          </figure>

          {/* La planche */}
          <div className="lg:order-1 lg:col-span-5">
            <div role="group" aria-label={t("hero.sheet_label")} className="space-y-2.5">
              {rows.map((row, r) => (
                <div key={r} className={`${s.film} ${s.small}`}>
                  <span aria-hidden className={s.holes} />
                  <div className="grid grid-cols-4 gap-1.5 px-1.5">
                    {row.map((m, c) => {
                      const on = m.id === print.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setPicked(m.id)}
                          aria-label={t(m.type === "VIDEO" ? "hero.pick_video" : "hero.pick_photo", { n: r * PER_ROW + c + 1, title: m.title })}
                          className="group relative block text-left focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-[#86EFAC]"
                        >
                          <span className="relative block aspect-[3/2] overflow-hidden bg-white/5">
                            {m.poster && <Photo src={m.poster} alt="" sizes="(max-width: 1023px) 23vw, 10vw" className="transition-opacity group-hover:opacity-75" />}
                          </span>
                          {on && (
                            <span className="absolute inset-x-0 top-0 aspect-[3/2]">
                              <PencilRing />
                            </span>
                          )}
                          <span aria-hidden className="flex h-6 items-center justify-between text-sm tabular-nums">
                            {r * PER_ROW + c + 1}
                            {m.type === "VIDEO" && <Play size={11} className="fill-[#86EFAC] text-[#86EFAC]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <span aria-hidden className={s.holes} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
