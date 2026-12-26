"use client";

import { memo, useEffect, useMemo, useRef } from "react";
import { useTranslations } from "next-intl";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { dateParts, dayNumber, formatDay, type CalendarNames, type DatedAnnouncement } from "./calendar";
import css from "./announcements.module.css";

const PAD = 150;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const at = (days: number): React.CSSProperties => ({ left: `calc(var(--ppd) * ${days})` });
const shift = (days: number) => `translate3d(calc(var(--ppd) * ${-days}), 0, 0)`;

/** Mois, jours et durée de chaque annonce : ne dépend pas du défilement. */
const Track = memo(function Track({ items, today, start, end, names, todayLabel }: {
  items: DatedAnnouncement[]; today: number; start: number; end: number; names: CalendarNames; todayLabel: string;
}) {
  const months = useMemo(() => {
    const out: { day: number; m: number; y: number }[] = [];
    let { y, m } = dateParts(start);
    for (let day = dayNumber(y, m, 1); day <= end; day = dayNumber(y, m, 1)) {
      out.push({ day, m, y });
      if (++m > 12) { m = 1; y++; }
    }
    return out;
  }, [start, end]);

  const bars = useMemo(() => {
    const lanes = [-Infinity, -Infinity, -Infinity];
    return [...items].sort((a, b) => a.published - b.published).map((a) => {
      const from = clamp(a.published, start, end);
      const to = clamp(Math.max(a.expiry ?? a.focus, a.published), start, end);
      const free = lanes.findIndex((l) => l < from);
      const lane = free < 0 ? 2 : free;
      lanes[lane] = Math.max(lanes[lane], to + 1);
      return { a, from, to, lane, focus: clamp(a.focus, start, end) };
    });
  }, [items, start, end]);

  return (
    <>
      <div className={css.ticks} style={{ width: `calc(var(--ppd) * ${end - start})` }} />
      {months.map(({ day, m, y }) => (
        <span key={day} className={css.month} style={at(day - start)}>
          <b>{names.months[m - 1]}</b>{m === 1 && ` ${y}`}
        </span>
      ))}
      {bars.map(({ a, from, to, lane, focus }) => (
        <span key={a.id} data-level={a.level} data-ended={a.state === "ended" || undefined} className={css.bar}
          style={{ ...at(from - start), width: `calc(var(--ppd) * ${to - from + 1})`, "--lane": lane } as React.CSSProperties}>
          <i style={at(focus - from)} />
        </span>
      ))}
      <span className={css.today} style={at(today - start)}>{todayLabel}</span>
    </>
  );
});

/**
 * La bande du temps. Elle glisse jusqu'à la date de l'annonce lue ; l'aiguille
 * reste en place, dans l'axe de la page. Purement visuelle : tout ce qu'elle
 * montre est écrit dans les annonces.
 */
export default function TimeBand({ items, today, names, listKey }: { items: DatedAnnouncement[]; today: number; names: CalendarNames; listKey: string }) {
  const t = useTranslations("AnnouncementsPage");
  const reduce = usePrefersReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const flag = useRef<HTMLSpanElement>(null);
  const current = useRef(today);

  const { start, end } = useMemo(() => {
    const days = items.flatMap((a) => [a.published, a.focus, a.expiry ?? a.focus]);
    // Une date très lointaine ne doit pas créer une bande de cent mille pixels.
    return {
      start: Math.max(Math.min(today, ...days), today - 1100) - PAD,
      end: Math.min(Math.max(today, ...days), today + 1100) + PAD,
    };
  }, [items, today]);

  useEffect(() => {
    const el = root.current, box = inner.current, strip = track.current, label = flag.current;
    if (!el || !box || !strip || !label) return;
    const nav = document.querySelector<HTMLElement>("body header");
    let raf = 0;
    let shownDay = NaN;
    let edge = "";
    let stops: { el: HTMLElement; y: number; h: number; day: number }[] = [];
    let marked: HTMLElement | null = null;

    const measure = () => {
      stops = [...document.querySelectorAll<HTMLElement>("[data-day]")].map((n) => {
        const r = n.getBoundingClientRect();
        return { el: n, y: r.top + window.scrollY, h: r.height || 1, day: clamp(Number(n.dataset.day), start + PAD, end - PAD) };
      });
    };

    const target = () => {
      if (!stops.length) return today;
      const line = window.scrollY + window.innerHeight * 0.4;
      let i = 0;
      while (i < stops.length - 1 && stops[i + 1].y <= line) i++;
      const s = stops[i], next = stops[i + 1];
      const k = clamp(((line - s.y) / s.h - 0.6) / 0.4, 0, 1);
      const go = !next ? 0 : reduce ? Number(k > 0.5) : k * k * (3 - 2 * k);
      const now = go > 0.5 && next ? next.el : s.el;
      if (now !== marked) {
        marked?.removeAttribute("data-current");
        now.setAttribute("data-current", "");
        marked = now;
      }
      return s.day + ((next?.day ?? s.day) - s.day) * go;
    };

    const frame = () => {
      raf = 0;
      const goal = target();
      const gap = goal - current.current;
      current.current = reduce || Math.abs(gap) < 0.03 ? goal : current.current + gap * 0.1;
      strip.style.transform = shift(current.current - start);
      const day = Math.round(current.current);
      if (day !== shownDay) {
        shownDay = day;
        label.textContent = formatDay(day, names);
      }

      // Aujourd'hui est sorti de la bande : une flèche au bord dit de quel côté il se trouve.
      const ppd = parseFloat(getComputedStyle(el).getPropertyValue("--ppd"));
      const x = strip.offsetLeft + (today - current.current) * ppd;
      const side = x < -8 ? "left" : x > el.clientWidth - 90 ? "right" : "";
      if (side !== edge) el.dataset.edge = edge = side;

      // Quand le menu est visible, la bande se range dessous.
      const top = el.getBoundingClientRect().top;
      const navOn = nav && !nav.className.includes("-translate-y-full");
      box.style.transform = `translateY(${navOn ? Math.max(0, nav.offsetHeight - Math.max(0, top)) : 0}px)`;
      box.style.transitionDuration = top <= 0 && !reduce ? "" : "0s";

      if (current.current !== goal) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const remeasure = () => { measure(); wake(); };

    remeasure();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", remeasure);
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.getElementById("annonces-liste") ?? document.body);
    const mo = new MutationObserver(wake);
    if (nav) mo.observe(nav, { attributes: true, attributeFilter: ["class"] });
    return () => {
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", remeasure);
      ro.disconnect();
      mo.disconnect();
      cancelAnimationFrame(raf);
      marked?.removeAttribute("data-current");
    };
  }, [today, start, end, names, reduce, listKey]);

  return (
    <div ref={root} aria-hidden className={css.band}>
      <div ref={inner} className={css.bandInner}>
        <div ref={track} className={css.track} style={{ transform: shift(today - start) }}>
          <Track items={items} today={today} start={start} end={end} names={names} todayLabel={t("today")} />
        </div>
        <span className={`${css.edge} left-0 pl-4`}>← {t("today")}</span>
        <span className={`${css.edge} right-0 pr-4`}>{t("today")} →</span>
        <span className={css.needle}><span ref={flag} className={css.flag}>{formatDay(today, names)}</span></span>
      </div>
    </div>
  );
}
