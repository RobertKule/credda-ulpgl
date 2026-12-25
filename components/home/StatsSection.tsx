"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "framer-motion";
import { useTranslations } from "next-intl";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { RiseTitle } from "@/components/home/motion";

export type StatId = "years" | "pubs" | "partners" | "cases";

interface StatItem {
  id?: StatId;
  label: string;
  value: number;
}

/** Compteur qui monte jusqu'à `value` lorsqu'il entre à l'écran. */
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -80px 0px" });
  const reduce = usePrefersReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, value, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setShown(Math.round(v)) });
    return () => controls.stop();
  }, [inView, value, reduce]);

  return (
    <span ref={ref}>
      <span className="sr-only">{value}</span>
      <span aria-hidden>{reduce ? value : shown}</span>
    </span>
  );
}

/**
 * Chiffres clés : le premier en très grand, les autres en liste. Seules les
 * valeurs réelles et non nulles s'affichent ; sans aucune, la section disparaît.
 */
export default function StatsSection({ data }: { data?: StatItem[] }) {
  const t = useTranslations("HomePage.stats");
  const [lead, ...rest] = (data ?? []).filter((s) => Number.isFinite(s.value) && s.value > 0);
  if (!lead) return null;

  return (
    <section aria-labelledby="stats-title" className="bg-background px-6 py-24 text-foreground lg:px-12 lg:py-36">
      <RiseTitle id="stats-title" text={`${t("titleLine1")} ${t("titleLine2")}`} className="max-w-[14ch] text-4xl lg:text-6xl" />

      <dl className="mt-10 grid gap-x-16 gap-y-12 lg:mt-4 lg:grid-cols-12 lg:items-end">
        <div className="flex flex-col-reverse lg:col-span-7">
          <dt className="mt-2 text-lg text-muted-foreground lg:text-xl">{lead.label}</dt>
          <dd className="-ml-[0.04em] font-serif text-[clamp(10rem,31vw,31rem)] font-semibold leading-[0.8] tracking-[-0.06em] text-primary lining-nums dark:text-[#8CCBA3]">
            <CountUp value={lead.value} />
          </dd>
        </div>
        <div className="lg:col-span-5">
          {rest.map((s) => (
            <div key={s.id ?? s.label} className="flex flex-row-reverse items-baseline justify-end gap-6 border-t border-foreground/15 py-6 last:border-b lg:py-8">
              <dt className="text-base text-muted-foreground lg:text-lg">{s.label}</dt>
              <dd className="min-w-[2.2ch] font-serif text-6xl font-semibold leading-none tracking-[-0.04em] lining-nums lg:text-7xl">
                <CountUp value={s.value} />
              </dd>
            </div>
          ))}
        </div>
      </dl>
    </section>
  );
}
