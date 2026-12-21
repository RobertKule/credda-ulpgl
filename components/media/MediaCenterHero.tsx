"use client";

import { useEffect, useRef, useState } from "react";
import { animate, m as motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, Film, Images, LayoutGrid, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import PageHeroCarousel, { type HeroSlide } from "@/components/shared/PageHeroCarousel";
import MediaGuide from "./MediaGuide";

interface Stats {
  media: number;
  videos: number;
}

interface Props {
  stats: Stats;
  /** Images révélées au survol des cartes de chiffres. */
  previews?: { media?: string | null; videos?: string | null; photos?: string | null };
  /** Images du carrousel : les plus récentes de la galerie, sinon des photos de l'institution. */
  images: string[];
}

function CountUp({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduce, value]);

  return <span ref={ref}>{reduce ? value : shown}</span>;
}

type Target = "all" | "videos" | "gallery" | null;

/** Demande à l'explorateur d'appliquer un filtre, puis d'y faire défiler la page. */
function goTo(target: Exclude<Target, null>) {
  window.dispatchEvent(new CustomEvent("mediacenter:filter", { detail: target }));
}

function Stat({
  icon: Icon,
  value,
  label,
  hint,
  target,
  preview,
  index,
}: {
  icon: LucideIcon;
  value: number;
  label: string;
  hint: string;
  target: Target;
  preview?: string | null;
  index: number;
}) {
  const body = (
    <>
      {/* Révélé au survol : une image du contenu sous un voile vert de la charte */}
      <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
          />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-[#08150E] via-[#0E3B22]/85 to-[#166534]/70 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
      </span>

      <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary transition-all duration-500 group-hover:border-white/40 group-hover:bg-white/15 group-hover:text-white group-focus-visible:border-white/40 group-focus-visible:bg-white/15 group-focus-visible:text-white sm:h-14 sm:w-14">
        <Icon size={24} strokeWidth={1.75} />
      </span>

      <span className="relative mt-auto flex w-full flex-col gap-1.5">
        <span className="text-[10px] font-bold uppercase leading-snug tracking-[0.18em] text-muted-foreground transition-colors duration-500 group-hover:text-white/80 group-focus-visible:text-white/80">
          {label}
        </span>
        <span className="font-serif text-5xl font-black leading-none text-foreground transition-all duration-500 group-hover:-translate-y-1 group-hover:text-white group-focus-visible:text-white sm:text-6xl">
          <CountUp value={value} />
        </span>
      </span>

      {target && (
        <span className="absolute right-4 top-4 flex items-center gap-2 text-white opacity-0 transition-all duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 max-lg:opacity-100 max-lg:text-primary">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-current transition-transform duration-500 group-hover:rotate-0 group-hover:bg-white group-hover:text-[#0E3B22] -rotate-45">
            <ArrowRight size={15} />
          </span>
        </span>
      )}
    </>
  );

  const cls =
    "group relative flex aspect-square w-full flex-col items-start overflow-hidden rounded-3xl border border-border/70 bg-card p-5 text-left shadow-lg shadow-black/5 transition-all duration-500 hover:-translate-y-1 hover:border-primary/60 hover:shadow-2xl hover:shadow-primary/25 dark:border-white/10 sm:p-6";

  return (
    <motion.div
      data-stat-card={target ?? undefined}
      className="w-[calc(50%-0.5rem)] sm:w-56 lg:w-64"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.7, delay: index * 0.12, ease: [0.16, 1, 0.3, 1] }}
    >
      {target ? (
        <button type="button" onClick={() => goTo(target)} aria-label={`${label} : ${hint}`} className={`${cls} cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>
          {body}
        </button>
      ) : (
        <div className={cls}>{body}</div>
      )}
    </motion.div>
  );
}

export default function MediaCenterHero({ stats, images, previews }: Props) {
  const t = useTranslations("MediaCenter.hero");
  const slides = t.raw("slides") as HeroSlide[];
  const shown = images.slice(0, slides.length);

  const photos = Math.max(0, stats.media - stats.videos);
  const items = [
    { icon: LayoutGrid, value: stats.media, label: t("stats.media"), hint: t("stats.see_all"), target: "all" as Target, preview: previews?.media },
    { icon: Film, value: stats.videos, label: t("stats.videos"), hint: t("stats.see_videos"), target: "videos" as Target, preview: previews?.videos },
    { icon: Images, value: photos, label: t("stats.photos"), hint: t("stats.see_photos"), target: "gallery" as Target, preview: previews?.photos },
  ];

  return (
    <>
      <PageHeroCarousel
        images={shown}
        slides={slides}
        primaryCta={{ label: t("cta"), href: "#mediatheque" }}
        prevLabel={t("prev")}
        nextLabel={t("next")}
        heightClass="min-h-[640px] lg:h-[88vh] lg:max-h-[880px]"
        contentPaddingClass="pb-40 sm:pb-48 lg:pb-56"
        wave
      />

      <section aria-label={t("badge")} className="pointer-events-none relative z-20 -mt-[7.5rem] sm:-mt-[9.5rem] lg:-mt-[10.5rem]">
        <div className="pointer-events-auto mx-auto flex max-w-5xl flex-wrap justify-center gap-4 px-6 lg:gap-6">
          {items.map((s, i) => (
            <Stat key={s.label} icon={s.icon} value={s.value} label={s.label} hint={s.hint} target={s.target} preview={s.preview} index={i} />
          ))}
        </div>
      </section>
      <MediaGuide />
    </>
  );
}
