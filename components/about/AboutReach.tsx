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
    <section className="relative overflow-hidden bg-[#08150E] py-24 lg:py-32 text-white">
      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="font-serif text-3xl md:text-5xl font-bold leading-[1.15] tracking-tight">
            {t("reach.title")}
          </h2>
          <p className="mt-5 text-sm md:text-base font-light leading-relaxed text-white/55">
            {t("reach.desc")}
          </p>
        </motion.div>

        <div className="relative mt-16 lg:mt-20">
          {/* Globe en fond, purement décoratif */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-70" aria-hidden>
            <div className="w-[min(90vw,620px)]">
              <AfricaGlobe />
            </div>
          </div>

          {shown.length > 0 && (
            <dl className="relative grid grid-cols-1 sm:grid-cols-3 gap-10 py-10 lg:py-20">
              {shown.map((stat, i) => (
                <motion.div
                  key={stat.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: i * 0.1, ease: EASE }}
                  className={`text-center ${i === 1 ? "sm:-mt-10" : "sm:mt-10"}`}
                >
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <span className="block font-serif text-4xl lg:text-5xl font-bold tabular-nums">
                      {statsData[stat.id]}
                      <span className="text-primary">+</span>
                    </span>
                    <span className="mt-2 block text-[11px] uppercase tracking-[0.2em] text-white/45">
                      {stat.label}
                    </span>
                  </dd>
                </motion.div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
