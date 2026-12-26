"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Photo from "./Photo";
import PencilRing from "./PencilRing";
import s from "./contact.module.css";
import { DEFAULT_RATIO, type Chosen, type ContactItem } from "./types";

/** Hauteur des vues, en pixels : téléphone, puis ordinateur. */
const HEIGHTS = { tall: [280, 460], medium: [260, 360] } as const;
const HEIGHT_CLASS = { tall: "[--h:280px] lg:[--h:460px]", medium: "[--h:260px] lg:[--h:360px]" } as const;

/** Vues dont l'image est dans la page dès le départ ; les suivantes attendent que la bande approche. */
const AT_ONCE = 8;

/** Une série de photos, montrée comme une bande de pellicule qu'on fait glisser. */
export default function FilmStrip({
  item,
  size,
  chosen,
  onOpen,
  inset,
  fromLeft = false,
}: {
  item: ContactItem;
  size: keyof typeof HEIGHTS;
  /** Rang de la vue entourée dans cette bande, ou null. */
  chosen: Chosen | null;
  onOpen: (file: number) => void;
  /** Classes de marge intérieure : alignent la première vue sur le texte de la page. */
  inset: string;
  /** La bande est à gauche du texte : elle se déroule depuis ce côté, sans passer dessus. */
  fromLeft?: boolean;
}) {
  const t = useTranslations("MediaCenter");
  const scroller = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [view, setView] = useState({ current: 0, prev: false, next: false });
  const [tab, setTab] = useState(0);
  const [near, setNear] = useState(false);
  const count = item.files.length;
  const [phone, desk] = HEIGHTS[size];
  const ringed = chosen?.id === item.id && chosen.place === "strip" ? chosen.file : null;

  // Une longue bande ne remplit pas la page de dizaines d'images avant qu'on s'en approche.
  useEffect(() => {
    const el = scroller.current;
    if (!el || count <= AT_ONCE) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [count]);

  // Numéro de la première vue visible, et sens dans lesquels la bande peut encore glisser.
  useEffect(() => {
    const el = scroller.current;
    const ul = list.current;
    if (!el || !ul) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const max = el.scrollWidth - el.clientWidth;
      const prev = el.scrollLeft > 4;
      const next = el.scrollLeft < max - 4;
      const frames = Array.from(ul.children) as HTMLElement[];
      const origin = frames[0]?.offsetLeft ?? 0;
      let current = frames.findIndex((f) => f.offsetLeft - origin + f.offsetWidth / 2 > el.scrollLeft);
      if (current < 0 || (!next && prev)) current = frames.length - 1;
      setView((v) => (v.current === current && v.prev === prev && v.next === next ? v : { current, prev, next }));
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    ask();
    el.addEventListener("scroll", ask, { passive: true });
    const ro = new ResizeObserver(ask);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", ask);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [count]);

  // La bande suit la visionneuse : à la fermeture, la photo retourne à une vue visible.
  useEffect(() => {
    const el = scroller.current;
    const frame = ringed === null ? null : (list.current?.children[ringed] as HTMLElement | undefined);
    if (!el || !frame) return;
    const left = frame.offsetLeft;
    if (left < el.scrollLeft || left + frame.offsetWidth > el.scrollLeft + el.clientWidth) {
      el.scrollTo({ left: left - (el.clientWidth - frame.offsetWidth) / 2, behavior: "instant" });
    }
  }, [ringed]);

  const slide = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: calm ? "instant" : "smooth" });
  };

  // Un seul arrêt de tabulation par bande ; les flèches passent d'une vue à l'autre.
  const onKeyDown = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: tab + 1, ArrowLeft: tab - 1, Home: 0, End: count - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const n = Math.max(0, Math.min(count - 1, to));
    setTab(n);
    const button = list.current?.children[n]?.querySelector("button");
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: "nearest", inline: "center" });
  };

  const arrow =
    "flex h-11 w-11 items-center justify-center border border-foreground/25 text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-30 dark:focus-visible:outline-[#86EFAC]";

  return (
    <div>
      <div className={`${s.unroll} ${fromLeft ? s.fromLeft : ""}`}>
        <div ref={scroller} className={`${s.scroller} ${HEIGHT_CLASS[size]}`} tabIndex={-1}>
          <div className={`w-max ${inset}`}>
            <div className={`${s.film} w-max`}>
              <span aria-hidden className={s.holes} />
              <ul ref={list} aria-label={item.title} onKeyDown={onKeyDown} className="flex gap-2.5 px-2.5">
                {item.files.map((file, i) => {
                  const r = file.ratio ?? DEFAULT_RATIO;
                  return (
                    <li key={`${file.url}-${i}`} className={`${s.frame} shrink-0 scroll-ml-5 sm:scroll-ml-8 lg:scroll-ml-12`} style={{ width: count === 1 ? `min(calc(var(--h) * ${r}), calc(100cqw - var(--edge)))` : `calc(var(--h) * ${r})` }}>
                      <button
                        type="button"
                        tabIndex={i === tab ? 0 : -1}
                        onFocus={() => setTab(i)}
                        onClick={() => onOpen(i)}
                        data-media-id={ringed === i ? item.id : undefined}
                        aria-label={count > 1 ? t("strip.open_frame", { n: i + 1, total: count, title: item.title }) : t("strip.open_one", { title: item.title })}
                        style={count === 1 ? { aspectRatio: r } : { height: "var(--h)" }}
                        className="group relative block w-full cursor-zoom-in overflow-hidden bg-white/5 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-[#86EFAC]"
                      >
                        {(i < AT_ONCE || near) && <Photo
                          src={file.url}
                          alt=""
                          fit={file.ratio ? "cover" : "contain"}
                          sizes={`(max-width: 1023px) ${Math.round(phone * r)}px, ${Math.round(desk * r)}px`}
                          className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />}
                        {ringed === i && <PencilRing />}
                      </button>
                      <span aria-hidden className="flex h-7 items-center justify-between px-0.5 text-sm tabular-nums">
                        <span>{i + 1}</span>
                        <span className="text-[#86EFAC]">▸</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <span aria-hidden className={s.holes} />
            </div>
          </div>
        </div>
      </div>

      {count > 1 && (view.prev || view.next) && (
        <div className={`mt-4 flex items-center gap-2 ${inset}`}>
          <button type="button" onClick={() => slide(-1)} disabled={!view.prev} aria-label={t("strip.back")} className={arrow}>
            <ArrowLeft size={18} />
          </button>
          <button type="button" onClick={() => slide(1)} disabled={!view.next} aria-label={t("strip.forward")} className={arrow}>
            <ArrowRight size={18} />
          </button>
          <p className="ml-3 text-base tabular-nums text-foreground/75">{t("strip.position", { n: view.current + 1, total: count })}</p>
        </div>
      )}
    </div>
  );
}
