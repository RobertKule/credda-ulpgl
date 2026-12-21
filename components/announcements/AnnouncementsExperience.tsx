"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m as motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, CalendarDays, ChevronDown, Info, Megaphone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import WaveDivider from "@/components/shared/WaveDivider";
import AnnouncementMarkdown from "./AnnouncementMarkdown";

/**
 * Les dates sont toujours lues dans le fuseau du centre (Goma) : serveur et
 * navigateur affichent ainsi le même jour, quel que soit l'endroit du monde
 * où la page est ouverte.
 */
const TZ = "Africa/Lubumbashi";
const DAY = 86_400_000;

export interface AnnouncementItem {
  id: string;
  priority: string;
  title: string | null;
  content: string;
  createdAt: string;
  expiresAt: string | null;
  isActive: boolean;
}

interface Ymd {
  y: number;
  m: number; // 1-12
  d: number;
}

const partsFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "numeric", day: "numeric" });

function toYmd(iso: string | number | Date): Ymd {
  const p = partsFmt.formatToParts(new Date(iso));
  const get = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return { y: get("year"), m: get("month"), d: get("day") };
}

/** Numéro de jour absolu (UTC) : permet de comparer et de compter des jours entiers. */
const dayNum = ({ y, m, d }: Ymd) => Math.round(Date.UTC(y, m - 1, d) / DAY);

const HERO_IMAGES = [
  "/images/hero/seanceCredda.jpg",
  "/images/hero/onSiteCredda.jpeg",
  "/images/hero/bureauCredda.jpg",
  "/images/hero/surlaClinique.jpg",
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (k: number) => k * k * (3 - 2 * k);

type State = "live" | "permanent" | "ended";

interface Enriched extends AnnouncementItem {
  state: State;
  /** Date mise en avant dans le calendrier : l'échéance, à défaut la publication. */
  focus: Ymd;
  published: Ymd;
  expiry: Ymd | null;
  /** Jours restants avant l'échéance (négatif si passée). */
  left: number | null;
}

function enrich(items: AnnouncementItem[], todayNum: number): Enriched[] {
  const out = items.map<Enriched>((a) => {
    const published = toYmd(a.createdAt);
    const expiry = a.expiresAt ? toYmd(a.expiresAt) : null;
    const left = expiry ? dayNum(expiry) - todayNum : null;
    const ended = !a.isActive || (left !== null && left < 0);
    const state: State = ended ? "ended" : expiry ? "live" : "permanent";
    return { ...a, state, focus: expiry ?? published, published, expiry, left };
  });

  // Ordre du voyage : d'abord ce qui expire bientôt, puis les annonces sans date
  // limite, enfin ce qui est terminé (la plus récemment terminée en premier).
  const rank = (e: Enriched) => (e.state === "live" ? 0 : e.state === "permanent" ? 1 : 2);
  return out.sort((a, b) => {
    const r = rank(a) - rank(b);
    if (r) return r;
    if (a.state === "live") return dayNum(a.expiry!) - dayNum(b.expiry!);
    if (a.state === "permanent") return b.createdAt.localeCompare(a.createdAt);
    return dayNum(b.focus) - dayNum(a.focus);
  });
}

/* ------------------------------------------------------------------ */
/* Calendrier                                                          */
/* ------------------------------------------------------------------ */

function CalendarCard({ item, todayNum, className = "" }: { item: Enriched | undefined; todayNum: number; className?: string }) {
  const t = useTranslations("AnnouncementsPage");
  const locale = useLocale();

  const focus = item?.focus ?? toYmd(todayNum * DAY);
  const { y, m } = focus;

  const monthName = useMemo(
    () => new Intl.DateTimeFormat(locale, { timeZone: "UTC", month: "long" }).format(new Date(Date.UTC(y, m - 1, 1))),
    [locale, y, m]
  );
  const weekdays = useMemo(() => {
    const f = new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "short" });
    // 1er janvier 2024 : un lundi.
    return Array.from({ length: 7 }, (_, i) => f.format(new Date(Date.UTC(2024, 0, 1 + i))).replace(".", "").slice(0, 3));
  }, [locale]);

  const cells = useMemo(() => {
    const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
    const total = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const prevTotal = new Date(Date.UTC(y, m - 1, 0)).getUTCDate();
    // 6 semaines toujours : la hauteur ne bouge pas d'un mois à l'autre. Les jours
    // des mois voisins complètent la grille, en grisé.
    return Array.from({ length: 42 }, (_, i) => {
      const d = i - lead + 1;
      if (d < 1) return { d: prevTotal + d, out: true };
      if (d > total) return { d: d - total, out: true };
      return { d, out: false };
    });
  }, [y, m]);

  const pubNum = item ? dayNum(item.published) : null;
  const expNum = item?.expiry ? dayNum(item.expiry) : null;
  const focusNum = dayNum(focus);

  let countdown = "";
  if (item) {
    if (item.state === "ended" && item.left === null) countdown = t("countdown.archived");
    else if (item.left === null) countdown = t("countdown.permanent");
    else if (item.left < 0) countdown = t("countdown.ago", { count: -item.left });
    else if (item.left === 0) countdown = t("countdown.today");
    else if (item.left === 1) countdown = t("countdown.tomorrow");
    else countdown = t("countdown.in", { count: item.left });
  }

  const focusLabel = new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(
    new Date(focusNum * DAY)
  );

  return (
    <div
      role="img"
      aria-label={`${t("calendar.label")} : ${focusLabel}`}
      className={`relative overflow-hidden rounded-[28px] border border-border/60 bg-card shadow-2xl shadow-black/15 dark:shadow-black/50 ${className}`}
    >
      {/* En-tête : le mois, comme sur un calendrier mural */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0E3B22] via-[#14532D] to-[#166534] px-6 pb-5 pt-7 text-white">
        <span aria-hidden className="absolute left-8 top-2.5 h-2.5 w-2.5 rounded-full bg-black/40 ring-2 ring-white/30" />
        <span aria-hidden className="absolute right-8 top-2.5 h-2.5 w-2.5 rounded-full bg-black/40 ring-2 ring-white/30" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${y}-${m}`}
            initial={{ opacity: 0, y: 16, rotateX: -40 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, y: -16, rotateX: 40 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            style={{ transformPerspective: 600 }}
            className="flex items-baseline justify-between gap-4"
          >
            <span className="font-serif text-3xl font-bold capitalize leading-none sm:text-4xl">{monthName}</span>
            <span className="font-serif text-xl tabular-nums text-white/70">{y}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="px-4 pb-4 pt-4 sm:px-5">
        <div className="grid grid-cols-7 pb-2 text-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          {weekdays.map((w, i) => (
            <span key={i}>{w}</span>
          ))}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${y}-${m}-grid`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="grid grid-cols-7 gap-y-1"
          >
            {cells.map(({ d, out }, i) => {
              if (out) {
                return (
                  <span key={i} className="flex h-9 items-center justify-center text-sm tabular-nums text-foreground/20 sm:h-10">
                    {d}
                  </span>
                );
              }
              const n = dayNum({ y, m, d });
              const isToday = n === todayNum;
              const isExpiry = expNum !== null && n === expNum;
              const isPub = pubNum !== null && n === pubNum;
              const inRange = pubNum !== null && expNum !== null && n >= pubNum && n <= expNum;
              const isFocus = n === focusNum;
              return (
                <span key={i} data-focus-day={isFocus ? "" : undefined} className="relative flex h-9 items-center justify-center sm:h-10">
                  {inRange && (
                    <span
                      aria-hidden
                      className={`absolute inset-y-1 bg-primary/12 ${n === pubNum ? "left-1 rounded-l-full" : "left-0"} ${
                        n === expNum ? "right-1 rounded-r-full" : "right-0"
                      }`}
                    />
                  )}
                  {isFocus && (
                    <>
                      <span aria-hidden className="absolute h-9 w-9 animate-ping rounded-full bg-primary/30 [animation-duration:2.4s] motion-reduce:hidden" />
                      <motion.span
                        aria-hidden
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 380, damping: 20, delay: 0.15 }}
                        className="absolute h-9 w-9 rounded-full bg-primary shadow-lg shadow-primary/40"
                      />
                    </>
                  )}
                  {isToday && !isFocus && <span aria-hidden className="absolute h-8 w-8 rounded-full ring-2 ring-primary/60" />}
                  <span
                    className={`relative text-sm tabular-nums ${
                      isFocus
                        ? "font-bold text-primary-foreground"
                        : isToday
                        ? "font-bold text-primary"
                        : isPub || isExpiry || inRange
                        ? "font-semibold text-foreground"
                        : "text-foreground/70"
                    }`}
                  >
                    {d}
                  </span>
                </span>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Légende + compte à rebours */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border/60 pt-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={item?.id ?? "none"}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest ${
                item?.state === "ended" ? "bg-muted text-muted-foreground" : "bg-primary/12 text-primary"
              }`}
            >
              <CalendarDays size={13} />
              {countdown}
            </motion.span>
          </AnimatePresence>
          <span className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" />
              {item?.expiry ? t("calendar.deadline") : t("calendar.published")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full ring-2 ring-primary/60" />
              {t("calendar.today")}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Carte d'annonce                                                     */
/* ------------------------------------------------------------------ */

function AnnouncementCard({ item, active }: { item: Enriched; active: boolean }) {
  const t = useTranslations("AnnouncementsPage");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const long = item.content.length > 280 || item.content.split("\n").length > 5;

  const prio = (item.priority || "INFO").toUpperCase();
  const badge =
    prio === "CRITICAL"
      ? { label: t("priorityCRITICAL"), Icon: AlertTriangle, cls: "border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400" }
      : prio === "WARNING"
      ? { label: t("priorityWARNING"), Icon: AlertTriangle, cls: "border-orange-500/25 bg-orange-500/10 text-orange-600 dark:text-orange-400" }
      : { label: t("priorityINFO"), Icon: Info, cls: "border-primary/25 bg-primary/10 text-primary" };

  const fmt = (ymd: Ymd, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...opts }).format(new Date(dayNum(ymd) * DAY));

  const statusLabel = item.state === "ended" ? (item.left !== null && item.left < 0 ? t("expired") : t("archived")) : t("active");

  return (
    <li id={`annonce-${item.id}`} data-ann-id={item.id} className="relative">
      <motion.article
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -8% 0px" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`flex gap-5 rounded-3xl border bg-card p-5 transition-[border-color,box-shadow] duration-500 sm:gap-6 sm:p-7 ${
          active ? "border-primary/50 shadow-xl shadow-primary/10" : "border-border/60 shadow-sm"
        } ${item.state === "ended" ? "opacity-90" : ""}`}
      >
        {/* Bloc date : le jour de l'échéance, comme une page de calendrier */}
        <div
          className={`flex h-[76px] w-16 shrink-0 flex-col items-center justify-center rounded-2xl border text-center sm:h-[88px] sm:w-[72px] ${
            item.state === "ended" ? "border-border bg-muted text-muted-foreground" : "border-primary/25 bg-primary/10 text-primary"
          }`}
        >
          <span className="text-[10px] font-bold uppercase tracking-widest">{fmt(item.focus, { month: "short" }).replace(".", "")}</span>
          <span className="font-serif text-3xl font-bold leading-none tabular-nums sm:text-4xl">{item.focus.d}</span>
          <span className="text-[10px] font-semibold tabular-nums opacity-70">{item.focus.y}</span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-widest ${badge.cls}`}>
              <badge.Icon size={12} />
              {badge.label}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-widest ${
                item.state === "ended" ? "bg-muted text-muted-foreground" : "bg-primary/15 text-primary"
              }`}
            >
              {statusLabel}
            </span>
          </div>

          {item.title && <h2 className="mb-2 font-serif text-xl font-bold leading-snug text-foreground sm:text-2xl">{item.title}</h2>}

          <div className={long && !open ? "relative max-h-[8.5rem] overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" : ""}>
            <AnnouncementMarkdown content={item.content} />
          </div>
          {long && (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className="mt-2 text-sm font-semibold text-primary underline-offset-4 hover:underline focus:outline-none focus-visible:underline"
            >
              {open ? t("card.readLess") : t("card.readMore")}
            </button>
          )}

          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
            <span>
              {t("card.publishedAt")} {fmt(item.published, { day: "numeric", month: "long", year: "numeric" })}
            </span>
            {item.expiry && (
              <span className="font-semibold text-foreground/70">
                {t("card.deadlineOn")} {fmt(item.expiry, { day: "numeric", month: "long", year: "numeric" })}
              </span>
            )}
          </p>
        </div>
      </motion.article>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

type Filter = "all" | "live" | "ended";

export default function AnnouncementsExperience({ items, now }: { items: AnnouncementItem[]; now: string }) {
  const t = useTranslations("AnnouncementsPage");
  const reduce = useReducedMotion();

  const todayNum = useMemo(() => dayNum(toYmd(now)), [now]);
  const all = useMemo(() => enrich(items, todayNum), [items, todayNum]);

  const [filter, setFilter] = useState<Filter>("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setSlide((s) => (s + 1) % HERO_IMAGES.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [reduce]);

  const liveCount = all.filter((a) => a.state !== "ended").length;
  const endedCount = all.length - liveCount;
  const shown = useMemo(
    () => all.filter((a) => (filter === "all" ? true : filter === "live" ? a.state !== "ended" : a.state === "ended")),
    [all, filter]
  );
  const active = shown.find((a) => a.id === activeId) ?? shown[0];

  // Le calendrier grandit et se redresse pendant les premiers écrans de défilement.
  const calRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = calRef.current;
    if (!el) return;
    if (reduce) {
      el.style.transform = "none";
      return;
    }
    let raf = 0;
    const apply = () => {
      raf = 0;
      const p = smooth(clamp(window.scrollY / (window.innerHeight * 0.8)));
      el.style.transform = `scale(${0.7 + 0.3 * p}) rotate(${(-4 * (1 - p)).toFixed(2)}deg)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduce]);

  // L'annonce qui passe au milieu de l'écran devient la destination du calendrier.
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const root = listRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActiveId((e.target as HTMLElement).dataset.annId ?? null);
        }
      },
      { rootMargin: "-42% 0px -42% 0px" }
    );
    root.querySelectorAll("[data-ann-id]").forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [shown]);

  // Flèche : de l'annonce lue jusqu'au jour qu'elle désigne dans le calendrier.
  const arrowRef = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = arrowRef.current;
    if (!svg || !active) return;
    const line = svg.querySelector<SVGPathElement>("[data-arrow-line]");
    const head = svg.querySelector<SVGPathElement>("[data-arrow-head]");
    const dot = svg.querySelector<SVGAnimateMotionElement>("[data-arrow-dot]");
    const dotWrap = svg.querySelector<SVGCircleElement>("[data-arrow-dotc]");
    if (!line || !head) return;
    let raf = 0;
    let alive = true;

    const hide = () => {
      svg.style.opacity = "0";
    };
    const measure = () => {
      raf = 0;
      const card = document.getElementById(`annonce-${active.id}`)?.querySelector("article");
      // Le calendrier existe en deux exemplaires (mobile et bureau) : on prend celui qui s'affiche.
      const day = [...document.querySelectorAll("[data-focus-day]")].find((n) => n.getBoundingClientRect().width > 0);
      if (!card || !day || window.innerWidth < 1024) return hide();
      const c = card.getBoundingClientRect();
      const d = day.getBoundingClientRect();
      const vh = window.innerHeight;
      // L'annonce doit être à l'écran pour qu'on la relie.
      if (c.bottom < 120 || c.top > vh - 80 || d.width === 0) return hide();

      const top = Math.max(c.top, 96);
      const bottom = Math.min(c.bottom, vh - 56);
      const x0 = c.right + 2;
      const y0 = (top + bottom) / 2;
      const cx = d.left + d.width / 2;
      const cy = d.top + d.height / 2;
      // On s'arrête au bord du rond du jour, côté annonce.
      const ang = Math.atan2(cy - y0, cx - x0);
      const x1 = cx - Math.cos(ang) * 24;
      const y1 = cy - Math.sin(ang) * 24;
      const dx = x1 - x0;
      const dy = y1 - y0;
      // La courbe quitte la carte à l'horizontale et arrive dans l'axe de la cible :
      // la pointe est toujours orientée vers le jour.
      const c1x = x0 + dx * 0.5;
      const c1y = y0;
      const c2x = x1 - dx * 0.3;
      const c2y = y1 - dy * 0.3;
      const path = `M ${x0} ${y0} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x1} ${y1}`;
      line.setAttribute("d", path);
      dot?.setAttribute("path", path);
      const tang = Math.atan2(y1 - c2y, x1 - c2x);
      const hx = (a: number, r: number) => x1 + Math.cos(tang + a) * r;
      const hy = (a: number, r: number) => y1 + Math.sin(tang + a) * r;
      head.setAttribute("d", `M ${hx(Math.PI - 0.5, 13)} ${hy(Math.PI - 0.5, 13)} L ${x1} ${y1} L ${hx(Math.PI + 0.5, 13)} ${hy(Math.PI + 0.5, 13)}`);
      svg.style.opacity = "1";
      if (dotWrap) dotWrap.style.display = "";
    };
    const schedule = () => {
      if (!raf && alive) raf = requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Le calendrier change de mois en une fraction de seconde : on suit son déplacement.
    const t0 = performance.now();
    let follow = 0;
    const loop = () => {
      measure();
      if (alive && performance.now() - t0 < 1100) follow = requestAnimationFrame(loop);
    };
    follow = requestAnimationFrame(loop);
    return () => {
      alive = false;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
      cancelAnimationFrame(follow);
    };
  }, [active]);

  const goList = useCallback(() => {
    document.getElementById("annonces-liste")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [reduce]);

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: t("filters.all"), count: all.length },
    { id: "live", label: t("filters.live"), count: liveCount },
    { id: "ended", label: t("filters.ended"), count: endedCount },
  ];

  return (
    <div className="relative overflow-x-clip">
      {/* Bandeau de la première page : photos de l'institution sous un voile vert, fondu dans le fond par une vague */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-[96vh] min-h-[640px] overflow-hidden bg-[#08150E]">
        {HERO_IMAGES.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt=""
            fill
            priority={i === 0}
            sizes="100vw"
            className={`object-cover transition-[opacity,transform] ease-out ${
              i === slide ? "scale-105 opacity-100 duration-[1400ms]" : "scale-100 opacity-0 duration-[1400ms]"
            }`}
            style={{ transitionDuration: i === slide ? "1400ms, 9000ms" : "1400ms, 1400ms" }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-[#08150E]/90 via-[#0E3B22]/80 to-[#14532D]/85" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px]" />
        <WaveDivider position="bottom" />
      </div>
      <div className="absolute inset-x-0 top-[calc(96vh-7.5rem)] z-10 hidden lg:block">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="flex gap-2 lg:max-w-[58%]">
            {HERO_IMAGES.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${i + 1} / ${HERO_IMAGES.length}`}
                aria-current={i === slide}
                onClick={() => setSlide(i)}
                className={`h-1.5 rounded-full transition-all duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  i === slide ? "w-10 bg-white" : "w-4 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="container relative mx-auto grid grid-cols-1 gap-x-10 px-6 lg:grid-cols-12 lg:px-12">
        {/* Colonne gauche : accroche puis liste */}
        <div className="min-w-0 lg:col-span-7">
          <section className="flex min-h-[88vh] flex-col justify-center pb-16 pt-32 text-white lg:min-h-[96vh] lg:pt-36">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] backdrop-blur">
              <Megaphone size={13} />
              {t("badge")}
            </span>
            <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
              {t.rich("hero.title", {
                em: (chunks) => <span className="italic text-emerald-400">{chunks}</span>,
              })}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">{t("hero.subtitle")}</p>

            <div className="mt-8 flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-widest">
              <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-emerald-300">{t("hero.live", { count: liveCount })}</span>
              <span className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-white/70">{t("hero.ended", { count: endedCount })}</span>
            </div>

            {/* Sur mobile, le calendrier se pose sous l'accroche */}
            <div className="mt-10 lg:hidden">
              <CalendarCard item={all[0]} todayNum={todayNum} className="mx-auto max-w-sm" />
            </div>

            <button
              type="button"
              onClick={goList}
              className="group mt-10 flex w-fit items-center gap-3 rounded-full bg-primary px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-primary-foreground shadow-lg shadow-black/30 transition hover:brightness-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300/50"
            >
              {t("hero.cta")}
              <ChevronDown size={16} className="transition-transform group-hover:translate-y-0.5" />
            </button>
          </section>

          <section id="annonces-liste" className="scroll-mt-24 pb-24 pt-6 lg:pb-32">
            {all.length > 0 ? (
              <>
                {/* Sur mobile : rappel de la date de l'annonce lue, collé sous la barre de navigation */}
                <div className="sticky top-[4.75rem] z-30 -mx-2 mb-4 lg:hidden">
                  {active && (
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/90 px-4 py-2.5 text-xs shadow-md backdrop-blur-md">
                      <span className="inline-flex items-center gap-2 font-bold uppercase tracking-widest text-primary">
                        <CalendarDays size={14} />
                        {active.focus.d}/{String(active.focus.m).padStart(2, "0")}/{active.focus.y}
                      </span>
                      <span className="truncate text-muted-foreground">
                        {active.left === null
                          ? t(active.state === "ended" ? "countdown.archived" : "countdown.permanent")
                          : active.left < 0
                          ? t("countdown.ago", { count: -active.left })
                          : active.left === 0
                          ? t("countdown.today")
                          : active.left === 1
                          ? t("countdown.tomorrow")
                          : t("countdown.in", { count: active.left })}
                      </span>
                    </div>
                  )}
                </div>

                <div role="tablist" className="mb-8 flex flex-wrap gap-2">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={filter === tab.id}
                      type="button"
                      onClick={() => setFilter(tab.id)}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-widest transition focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 ${
                        filter === tab.id
                          ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/25"
                          : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      }`}
                    >
                      {tab.label}
                      <span className={`rounded-full px-2 py-0.5 text-[10px] tabular-nums ${filter === tab.id ? "bg-white/20" : "bg-muted"}`}>{tab.count}</span>
                    </button>
                  ))}
                </div>

                <ul ref={listRef} className="space-y-6" key={filter}>
                  {shown.map((a) => (
                    <AnnouncementCard key={a.id} item={a} active={a.id === active?.id} />
                  ))}
                </ul>
              </>
            ) : (
              <div className="rounded-3xl border border-dashed border-border bg-muted/20 py-20 text-center">
                <Megaphone className="mx-auto mb-4 h-10 w-10 text-muted-foreground/30" />
                <p className="font-semibold text-foreground">{t("empty")}</p>
                <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{t("emptyHint")}</p>
              </div>
            )}
          </section>
        </div>

        {/* Colonne droite : le calendrier suit la lecture (grands écrans) */}
        <aside className="relative hidden lg:col-span-5 lg:block">
          <div className="sticky top-[max(6.5rem,calc(50vh-300px))] pt-4">
            <div ref={calRef} className="origin-center will-change-transform">
              <CalendarCard item={active} todayNum={todayNum} className="mr-auto max-w-[440px]" />
            </div>
          </div>
        </aside>
      </div>

      {/* Flèche annonce → calendrier (grands écrans) */}
      <svg
        key={active?.id}
        ref={arrowRef}
        aria-hidden
        style={{ opacity: 0 }}
        className="pointer-events-none fixed inset-0 z-30 hidden h-screen w-screen overflow-visible text-primary transition-opacity duration-500 lg:block dark:text-emerald-400"
      >
        <path data-arrow-line fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeDasharray="1 8" />
        <path data-arrow-head fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        {!reduce && (
          <circle data-arrow-dotc r={4.5} fill="currentColor">
            <animateMotion data-arrow-dot dur="1.8s" repeatCount="indefinite" path="M0,0" />
          </circle>
        )}
      </svg>
    </div>
  );
}
