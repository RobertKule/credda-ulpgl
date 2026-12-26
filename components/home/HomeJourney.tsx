"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m as motion, useInView } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { EASE, RiseTitle } from "@/components/home/motion";

interface Milestone {
  year: string;
  title: string;
  desc: string;
}

/** Années accompagnées d'une photo, qui apparaît derrière le chiffre. */
const PHOTOS: Record<string, string> = { "2026": "/images/parcours/cours-makoki-2026.webp" };

/** Un chiffre qui roule comme un compteur kilométrique. */
function Digit({ value }: { value: number }) {
  return (
    <span className="relative inline-block h-[1em] w-[0.6em] overflow-hidden text-center">
      <span
        className="absolute inset-x-0 top-0 block transition-transform duration-[1100ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
        style={{ transform: `translateY(-${value * 10}%)` }}
      >
        {Array.from({ length: 10 }, (_, n) => (
          <span key={n} className="block h-[1em] leading-none">
            {n}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Le parcours du centre : une année géante, son récit, et la frise pour naviguer. */
export default function HomeJourney() {
  const t = useTranslations("AboutPage");
  const items = t.raw("history.timeline") as Milestone[];
  const reduce = usePrefersReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "-25% 0px" });
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const running = inView && !paused && !reduce;

  if (!items?.length) return null;
  const current = items[active];

  return (
    <section ref={ref} id="history" className="relative isolate overflow-hidden bg-[#0E3B22] px-6 pb-16 pt-24 text-white lg:px-12 lg:pb-20 lg:pt-32">
      {Object.entries(PHOTOS).map(([year, src]) => (
        <div key={year} aria-hidden className={`absolute inset-0 -z-10 transition-opacity duration-1000 ${current.year === year ? "opacity-100" : "opacity-0"}`}>
          <Image src={src} alt="" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 [--voile:180deg] lg:[--voile:90deg] bg-[linear-gradient(var(--voile),rgba(10,42,24,0.5)_0%,rgba(10,42,24,0.62)_55%,rgba(10,42,24,0.9)_80%)]" />
        </div>
      ))}
      <RiseTitle text={t("journey.title").replace(/\.$/, "")} className="text-3xl lg:text-5xl" />

      <div className="mt-10 grid gap-x-16 gap-y-10 lg:mt-6 lg:grid-cols-12 lg:items-end">
        <p aria-hidden className="-ml-[0.03em] whitespace-nowrap font-serif text-[clamp(8.4rem,27vw,27rem)] font-semibold leading-none tracking-[-0.05em] lining-nums lg:col-span-8">
          {current.year.split("").map((d, i) => (
            <Digit key={i} value={Number(d)} />
          ))}
        </p>
        <div className="min-h-[13.5rem] lg:col-span-4 lg:min-h-[17rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.year}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } }}
              exit={{ opacity: 0, y: -12, transition: { duration: 0.25 } }}
            >
              <h3 className="font-serif text-2xl font-semibold leading-tight lg:text-3xl">
                <span className="sr-only">{current.year} : </span>
                {current.title}
              </h3>
              <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-white/85 lg:text-lg">{current.desc}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-10 flex items-end gap-4 lg:mt-14 lg:gap-8">
        <div className="flex flex-1 gap-1 lg:gap-3">
          {items.map((m, i) => (
            <button
              key={m.year}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`${m.year} : ${m.title}`}
              aria-current={i === active ? "true" : undefined}
              className="group flex min-h-11 flex-1 flex-col justify-end gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span className={`hidden text-sm tabular-nums transition-colors md:block ${i === active ? "text-white" : "text-white/70 group-hover:text-white"}`}>{m.year}</span>
              <span className="relative mb-1 block h-0.5 w-full overflow-hidden bg-white/30">
                {i === active && (
                  <span
                    className="hero-timer absolute inset-0 origin-left bg-white"
                    style={{ animationPlayState: running ? "running" : "paused" }}
                    onAnimationEnd={() => running && setActive((active + 1) % items.length)}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
        {!reduce && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? t("journey.play") : t("journey.pause")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/35 transition-colors hover:bg-white hover:text-[#0E3B22] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        )}
      </div>
    </section>
  );
}
