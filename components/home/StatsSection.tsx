"use client";

import { m as motion, useMotionValue, useTransform, animate, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Landmark, BookOpen, Globe2, Scale, BarChart3 } from "lucide-react";
import { useTheme } from "@/components/shared/ThemeProvider";

/** Une icone par indicateur, plutot qu'un chiffre seul. */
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

const CountUp = ({ value, suffix = "" }: { value: number; suffix?: string }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (isInView) {
      const controls = animate(count, value, { duration: 2, ease: "easeOut" });
      return controls.stop;
    }
  }, [isInView, value, count]);

  useEffect(() => {
    return rounded.onChange((latest) => setDisplayValue(latest));
  }, [rounded]);

  return <span ref={ref}>{displayValue}{suffix}</span>;
};

export default function StatsSection({ data }: StatsSectionProps) {
  const t = useTranslations("HomePage.stats");

  // Aucune valeur de repli : les chiffres affiches viennent uniquement des
  // donnees reelles. Les anciens defauts 18, 7+, 15 et 120+ s'affichaient des
  // que la base etait vide ou injoignable, donc des chiffres faux.
  const stats = (data ?? []).filter((s) => Number.isFinite(s.value) && s.value > 0);

  // Plutot qu'un compteur faux, aucune section.
  if (stats.length === 0) return null;

  return (
    <section className="
  relative py-10 lg:py-14 mx-4 lg:mx-8 my-6
  rounded-md overflow-hidden
  bg-background/60 backdrop-blur-xl
  border border-border/10
  shadow-[0_20px_80px_-30px_rgba(0,0,0,0.25)]
">
     {/* BACKGROUND SVG */}
<div className="absolute right-[-10%] top-[-30%] w-[420px] h-[420px] opacity-[0.05] pointer-events-none" aria-hidden>  
  <svg viewBox="0 0 100 100" className="w-full h-full animate-pulse">
    
    {/* cercle principal */}
    <circle
      cx="50"
      cy="50"
      r="48"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.3"
      className="text-primary/30"
    />

    {/* grille radiale */}
    <path
      d="M50 2 L50 98"
      stroke="currentColor"
      strokeWidth="0.2"
      className="text-foreground/20"
    />
    <path
      d="M2 50 L98 50"
      stroke="currentColor"
      strokeWidth="0.2"
      className="text-foreground/20"
    />

    {/* diagonales subtiles */}
    <path
      d="M15 15 L85 85"
      stroke="currentColor"
      strokeWidth="0.15"
      className="text-primary/10"
    />
    <path
      d="M85 15 L15 85"
      stroke="currentColor"
      strokeWidth="0.15"
      className="text-primary/10"
    />

    {/* cercle secondaire flottant */}
    <circle
      cx="50"
      cy="50"
      r="30"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.2"
      className="text-primary/10"
      opacity="0.6"
    />

  </svg>
</div>
      <div className="container mx-auto px-6 lg:px-12 relative z-10">

        {/* HEADER */}
        <div className="max-w-3xl mb-16 lg:mb-20 text-center lg:text-left">
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-[11px] font-bold tracking-[0.3em] uppercase text-primary mb-4"
          >
            {t("badge") || "Impact & Excellence"}
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-2xl md:text-3xl lg:text-4xl font-serif font-black leading-tight text-foreground"
          >
            {t("titleLine1") || "L'impact du CREDDA"} <br />
            {t("titleLine2") || "en chiffres"}
          </motion.h2>
        </div>

        {/* STATS GRID */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">

          {stats.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 + idx * 0.1 }}
              className="
    group relative flex flex-col items-center lg:items-start
    text-center lg:text-left
    p-4 rounded-md
    border border-transparent
    transition-all duration-300 ease-out
    hover:bg-muted/40
    hover:-translate-y-1
    hover:border-primary/20
  "
            >
              {/* ICONE */}
              {(() => {
                const Icon = stat.id ? STAT_ICONS[stat.id] : BarChart3;
                return (
                  <span
                    aria-hidden
                    className="mb-3 w-9 h-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground"
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                );
              })()}

              {/* NOMBRE */}
              <div
                className="
      text-3xl lg:text-4xl font-serif font-black tracking-tight
      text-foreground tabular-nums mb-1
      transition-colors duration-300
      group-hover:text-primary
    "
              >
                <CountUp value={stat.value} suffix={stat.suffix} />
              </div>

              {/* LABEL */}
              <p className="
    text-[11px] font-semibold uppercase tracking-wide
    text-muted-foreground max-w-[160px] leading-snug
    transition-colors duration-300
    group-hover:text-foreground
  ">
                {stat.label}
              </p>

              {/* underline */}
              <div className="
    mt-3 w-8 h-[2px] bg-primary/30
    transition-all duration-300 ease-out
    group-hover:w-16 group-hover:bg-primary
  " />
            </motion.div>
          ))}

        </div>
      </div>
    </section>
  );
}