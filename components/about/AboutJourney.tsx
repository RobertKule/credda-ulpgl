"use client";

import React, { useState } from "react";
import Image from "next/image";
import { m as motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

const EASE = [0.16, 1, 0.3, 1] as const;

interface Milestone {
  year: string;
  title: string;
  desc: string;
}

/**
 * Parcours du centre, année par année.
 *
 * Les années forment une liste de boutons : sélectionner une année affiche
 * le jalon correspondant. Les jalons proviennent des réalisations
 * documentées, communes à l'accueil et à cette page.
 */
export default function AboutJourney() {
  const t = useTranslations("AboutPage");
  const milestones = t.raw("history.timeline") as Milestone[];
  const [active, setActive] = useState(0);

  if (!milestones?.length) return null;
  const current = milestones[active];

  return (
    <section className="py-24 lg:py-32" id="parcours">
      <div className="container mx-auto px-6">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mb-14 max-w-xl font-serif text-3xl md:text-5xl font-bold leading-[1.1] tracking-tight text-foreground"
        >
          {t("journey.title")}
        </motion.h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Années */}
          <ul className="lg:col-span-2 flex lg:flex-col gap-x-5 gap-y-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
            {milestones.map((m, i) => (
              <li key={m.year}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-current={i === active}
                  className={`text-lg lg:text-xl font-semibold tabular-nums transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm ${
                    i === active ? "text-foreground" : "text-muted-foreground/40 hover:text-muted-foreground"
                  }`}
                >
                  {m.year}
                </button>
              </li>
            ))}
          </ul>

          {/* Jalon sélectionné */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.year}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <h3 className="font-serif text-xl md:text-2xl font-bold leading-snug text-foreground">
                  {current.title}
                </h3>
                <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-muted-foreground">
                  {current.desc}
                </p>
                <p className="mt-8 font-serif text-6xl md:text-7xl font-bold tracking-tight text-foreground tabular-nums">
                  {current.year}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Visuel et repère de lecture */}
          <div className="lg:col-span-5 relative">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted/40">
              <Image
                src="/images/hero/onSiteCredda.jpeg"
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>

            <span className="absolute -bottom-6 right-4 hidden sm:flex h-24 w-24 items-center justify-center rounded-3xl bg-primary text-center text-[11px] font-bold leading-tight text-primary-foreground shadow-xl">
              {t("journey.scroll")}
              <ArrowRight size={13} className="ml-1" aria-hidden />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
