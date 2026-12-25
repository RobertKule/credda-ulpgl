"use client";

import { useEffect, useRef, useState } from "react";
import { m as motion, AnimatePresence, useInView, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import AboutQuestion from "@/components/about/AboutQuestion";
import SectionArrow from "@/components/about/SectionArrow";

const EASE = [0.16, 1, 0.3, 1] as const;
const STEP_MS = 3600; // durée d'une étape de l'animation
const CARD_MAX = 340; // largeur maximale du message, en px

interface Milestone {
  year: string;
  title: string;
  desc: string;
}

/**
 * Parcours du centre : une ligne du temps qui avance d'elle-même, année après
 * année. Le message du jalon courant apparaît juste au-dessus de son point, sous
 * la forme d'une petite bulle, et glisse d'un point à l'autre. Le survol (ou le
 * focus, ou un appui) suspend l'animation sur l'année visée ; un bouton permet de
 * la suspendre ou de la reprendre. L'animation ne tourne que lorsque la section
 * est à l'écran, et pas du tout si la personne a demandé moins de mouvement.
 */
export default function AboutJourney({ next = "#cde", question = false }: { next?: string | null; question?: boolean } = {}) {
  const t = useTranslations("AboutPage");
  const q = useTranslations("AboutPage.q");
  const items = t.raw("history.timeline") as Milestone[];
  const reduce = useReducedMotion();

  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { margin: "-15% 0px" });

  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  const [paused, setPaused] = useState(false);
  const [width, setWidth] = useState(900);

  const count = items?.length ?? 0;
  const playing = !reduce && inView && !hover && !paused && count > 1;

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setActive((i) => (i + 1) % count), STEP_MS);
    return () => clearInterval(id);
  }, [playing, count]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const apply = () => setWidth(el.clientWidth);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!count) return null;

  const current = items[active];
  const pct = count > 1 ? active / (count - 1) : 0;
  const cardW = Math.min(CARD_MAX, width);
  const nodeX = pct * width;
  const cardX = Math.min(Math.max(nodeX - cardW / 2, 0), width - cardW);

  const select = (i: number) => {
    setActive(i);
    setHover(true);
  };

  return (
    <section className="scroll-mt-16 px-6 pb-24 pt-16 lg:pb-32 lg:pt-20" id="parcours">
      <div className="container mx-auto max-w-6xl">
        {question ? (
          <AboutQuestion n={3} question={q("since.question")} answer={q("since.answer")} className="mb-10 lg:mb-12">
            <p className="mt-6 text-xs font-light text-muted-foreground">{t("journey.hint")}</p>
          </AboutQuestion>
        ) : (
          <div className="mx-auto mb-14 flex max-w-3xl flex-col items-center text-center lg:mb-16">
            <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">{t("history.badge")}</span>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: EASE }}
              className="mt-5 font-serif text-3xl font-bold leading-[1.12] tracking-tight text-foreground md:text-5xl"
            >
              {t("journey.title")}
            </motion.h2>
            <p className="mt-5 text-sm font-light leading-relaxed text-muted-foreground md:text-base">{t("journey.hint")}</p>
          </div>
        )}

        <div
          ref={wrapRef}
          className="relative mx-auto w-full max-w-5xl"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocusCapture={() => setHover(true)}
          onBlurCapture={() => setHover(false)}
        >
          {/* Bulle du jalon courant : elle glisse d'un point à l'autre */}
          <div className="relative h-[265px] sm:h-[250px]" aria-live="off">
            <motion.div
              animate={{ x: cardX }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 18 }}
              style={{ width: cardW }}
              className="absolute bottom-3 left-0"
            >
              <div className="relative rounded-2xl border border-primary/20 bg-card p-5 text-left shadow-xl shadow-black/10">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.year}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3 }}
                  >
                    <span className="inline-block rounded-full bg-primary px-3 py-0.5 font-serif text-sm font-bold tabular-nums text-primary-foreground">
                      {current.year}
                    </span>
                    <h3 className="mt-3 font-serif text-lg font-bold leading-snug text-foreground">{current.title}</h3>
                    <p className="mt-2 text-[13px] font-light leading-relaxed text-muted-foreground line-clamp-6">
                      {current.desc}
                    </p>
                  </motion.div>
                </AnimatePresence>
                {/* Pointe de la bulle, alignée sur le point de l'année */}
                {/* Le glissement (x) et la rotation sont sur deux éléments distincts : sur un
                    seul, la rotation s'appliquerait après la translation et décalerait la pointe. */}
                <motion.span
                  animate={{ x: nodeX - cardX - 8 }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 18 }}
                  className="absolute -bottom-2 left-0 block h-4 w-4"
                  aria-hidden
                >
                  <span className="block h-full w-full rotate-45 border-b border-r border-primary/20 bg-card" />
                </motion.span>
              </div>
            </motion.div>
          </div>

          {/* Ligne du temps */}
          <div className="relative mx-2 mt-2 h-10 sm:mx-0">
            <div className="absolute left-0 right-0 top-[11px] h-1 rounded-full bg-border" />
            <motion.div
              className="absolute left-0 top-[11px] h-1 rounded-full bg-primary"
              animate={{ width: `${pct * 100}%` }}
              transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EASE }}
            />
            {items.map((m, i) => {
              const reached = i <= active;
              const isActive = i === active;
              return (
                <button
                  key={m.year}
                  type="button"
                  onMouseEnter={() => select(i)}
                  onFocus={() => select(i)}
                  onClick={() => {
                    select(i);
                    setPaused(true);
                  }}
                  aria-label={`${t("journey.year")} ${m.year} : ${m.title}`}
                  aria-current={isActive}
                  style={{ left: `${count > 1 ? (i / (count - 1)) * 100 : 0}%` }}
                  className="group/node absolute top-0 flex -translate-x-1/2 flex-col items-center focus:outline-none"
                >
                  <span
                    className={`relative flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all duration-500 group-focus-visible/node:ring-4 group-focus-visible/node:ring-primary/30 ${
                      reached ? "border-primary bg-primary" : "border-border bg-background group-hover/node:border-primary/50"
                    } ${isActive ? "scale-125" : ""}`}
                  >
                    {isActive && !reduce && (
                      <span className="absolute inset-0 animate-ping rounded-full bg-primary/40" aria-hidden />
                    )}
                    <span className={`h-2 w-2 rounded-full ${reached ? "bg-primary-foreground" : "bg-border"}`} />
                  </span>
                  <span
                    className={`mt-2 font-serif text-[11px] font-bold tabular-nums transition-colors sm:text-sm ${
                      isActive ? "text-primary" : reached ? "text-foreground/70" : "text-muted-foreground/50"
                    }`}
                  >
                    {m.year}
                  </span>
                </button>
              );
            })}
          </div>

          {!reduce && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? t("journey.play") : t("journey.pause")}
                className="flex items-center gap-2 rounded-full border border-border/60 px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {paused ? <Play size={13} /> : <Pause size={13} />}
                {paused ? t("journey.play") : t("journey.pause")}
              </button>
            </div>
          )}
        </div>

        {next && (
          <div className="mt-16 flex justify-center">
            <SectionArrow href={next} />
          </div>
        )}
      </div>
    </section>
  );
}
