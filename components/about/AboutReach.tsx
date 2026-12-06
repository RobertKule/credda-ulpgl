"use client";

import dynamic from "next/dynamic";
import { m as motion } from "framer-motion";
import { useTranslations } from "next-intl";

const AfricaGlobe = dynamic(() => import("@/components/home/AfricaGlobe"), { ssr: false });

const EASE = [0.16, 1, 0.3, 1] as const;

/** Bande sombre : portée du centre, adossée à des chiffres réels. */
export default function AboutReach({ statsData }: { statsData: Record<string, number> }) {
  const t = useTranslations("AboutPage");
  const stats = t.raw("impact.stats") as { id: string; label: string }[];
  const shown = stats.filter((s) => (statsData[s.id] ?? 0) > 0).slice(0, 3);

  return (
    <section className="relative overflow-hidden py-24 lg:py-32">
      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="font-serif text-3xl md:text-5xl font-bold leading-[1.15] tracking-tight text-foreground">
            {t("reach.title")}
          </h2>
          <p className="mt-5 text-sm md:text-base font-light leading-relaxed text-muted-foreground">
            {t("reach.desc")}
          </p>
        </motion.div>

        <div className="relative mt-16 lg:mt-20">
          {/* Globe en fond, purement décoratif */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
            <div className="w-[min(112vw,980px)] opacity-90">
              <AfricaGlobe />
            </div>
          </div>

          {shown.length > 0 && (
            <dl className="relative grid grid-cols-1 sm:grid-cols-3 gap-10 py-16 lg:py-32">
              {shown.map((stat, i) => (
                <motion.div
                  key={stat.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: i * 0.1, ease: EASE }}
                  className={`flex flex-col items-center text-center ${i === 1 ? "sm:-mt-14" : "sm:mt-14"}`}
                >
                  <dd className="order-1 font-serif text-4xl lg:text-6xl font-bold tabular-nums text-foreground">
                    {statsData[stat.id]}
                    {statsData[stat.id] >= 10 && <span className="text-primary">+</span>}
                  </dd>
                  <dt className="order-2 mt-2 text-[11px] uppercase tracking-[0.2em] text-muted-foreground/70">
                    {stat.label}
                  </dt>
                </motion.div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
