"use client";

import { useEffect, useRef, useState } from "react";
import { m as motion, animate, useInView, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Landmark, BookOpen, Globe2, Scale, BarChart3 } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Une icône par indicateur, plutôt qu'un chiffre seul. */
const STAT_ICONS = {
  years: Landmark,
  pubs: BookOpen,
  partners: Globe2,
  cases: Scale,
} as const;

export type StatId = keyof typeof STAT_ICONS;

interface StatItem {
  id?: StatId;
  label: string;
  value: number;
  suffix?: string;
}

interface StatsSectionProps {
  data?: StatItem[];
}

/** Compteur qui monte de 0 à `value` lorsqu'il entre à l'écran. */
function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, value, {
      duration: 2.2,
      ease: "easeOut",
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, reduce]);

  const display = reduce ? value : shown;
  return (
    <span ref={ref} aria-label={`${value}${suffix}`}>
      <span aria-hidden>
        {display}
        {suffix}
      </span>
    </span>
  );
}

/**
 * Chiffres clés. Bande vert profond de la charte, quatre colonnes séparées
 * par un filet. Aucune valeur de repli : seules les données réelles non
 * nulles s'affichent, et la section disparaît s'il n'en reste aucune.
 */
export default function StatsSection({ data }: StatsSectionProps) {
  const t = useTranslations("HomePage.stats");
  const stats = (data ?? []).filter((s) => Number.isFinite(s.value) && s.value > 0);
  if (stats.length === 0) return null;

  return (
    <section
      aria-labelledby="stats-title"
      className="relative overflow-hidden border-y border-primary/15 bg-gradient-to-br from-green-50 via-white to-emerald-50 py-16 text-foreground dark:border-white/10 dark:from-[#0A1F13] dark:via-[#07150C] dark:to-[#040D06] dark:text-white lg:py-24"
    >
      {/* Trame discrète et halo vert */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07] [--dot:#166534] dark:[--dot:#ffffff]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, var(--dot) 1px, transparent 0)",
          backgroundSize: "26px 26px",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px] dark:bg-primary/20"
      />
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent dark:via-green-400/50" />

      <div className="container relative z-10 mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mx-auto mb-12 flex max-w-3xl flex-col items-center text-center lg:mb-16"
        >
          <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary dark:text-green-400">{t("badge")}</span>
          <h2 id="stats-title" className="mt-4 font-serif text-3xl font-bold leading-tight md:text-4xl lg:text-5xl">
            {t("titleLine1")} <span className="italic text-primary dark:text-green-400">{t("titleLine2")}</span>
          </h2>
          <div aria-hidden className="mt-6 h-px w-16 bg-primary/50 dark:bg-green-400/60" />
        </motion.div>

        <dl className="grid grid-cols-2 gap-y-12 lg:grid-cols-4 lg:gap-y-0">
          {stats.map((stat, i) => {
            const Icon = stat.id ? STAT_ICONS[stat.id] : BarChart3;
            return (
              <motion.div
                key={stat.id ?? i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: i * 0.12, ease: EASE }}
                className={`group flex flex-col items-center px-4 text-center ${
                  i > 0 ? "lg:border-l lg:border-primary/15 dark:lg:border-white/10" : ""
                } ${i % 2 === 1 ? "border-l border-primary/15 dark:border-white/10 lg:border-l" : ""}`}
              >
                <span
                  aria-hidden
                  className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary transition-colors duration-300 group-hover:border-primary/60 group-hover:bg-primary/15 dark:border-white/15 dark:bg-white/5 dark:text-green-400 dark:group-hover:border-green-400/60 dark:group-hover:bg-green-400/10"
                >
                  <Icon size={20} strokeWidth={1.75} />
                </span>
                <dd className="order-1 font-serif text-5xl font-black leading-none tracking-tight tabular-nums md:text-6xl">
                  <CountUp value={stat.value} suffix={stat.suffix} />
                </dd>
                <dt className="order-2 mt-4 max-w-[190px] text-[11px] font-semibold uppercase leading-snug tracking-[0.16em] text-muted-foreground dark:text-white/65">
                  {stat.label}
                </dt>
              </motion.div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
