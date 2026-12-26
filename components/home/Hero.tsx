"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { m as motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import HeroStage, { HERO_STAGE } from "@/components/home/HeroStage";
import IdentityCard from "@/components/home/IdentityCard";
import SafeImage from "@/components/ui/SafeImage";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

/** Dernière publication : un lien concret à lire. */
export interface HeroLatest {
  href: string;
  title: string;
  image?: string | null;
  date?: string;
}

/** Identifiant de la section qui suit le hero, cible du bouton de défilement. */
export const AFTER_HERO_ID = "apres-hero";

/**
 * Hero de l'accueil : une photo plein écran et un grand titre dont le dernier
 * mot change avec la photo. Les chapitres en bas servent à la fois de
 * navigation et de minuterie (la barre pleine déclenche le chapitre suivant).
 */
export default function Hero({ latest }: { latest?: HeroLatest | null }) {
  const t = useTranslations("HomePage.hero");
  const tCta = useTranslations("HomePage.cta");
  const reduce = usePrefersReducedMotion();

  const words = t.raw("title_carousel") as string[];
  const chapters = t.raw("chapters") as string[];
  const alts = t.raw("slides_alt") as string[];
  const count = Math.min(HERO_STAGE.length, words.length);

  const [{ active, previous }, setSlide] = useState<{ active: number; previous: number | null }>({ active: 0, previous: null });
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const running = !paused && inView && !reduce;

  const goTo = useCallback(
    (i: number) => setSlide((s) => (s.active === i ? s : { active: (i + count) % count, previous: s.active })),
    [count]
  );

  // Hors de l'écran, le diaporama s'arrête : ni calcul ni téléchargement inutile.
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  // Balayage du doigt.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) goTo(active + (dx < 0 ? 1 : -1));
  };

  // Au défilement : la photo suit plus lentement et les deux lignes s'écartent.
  // Le hero est en haut de page : la position de la page suffit.
  const { scrollY } = useScroll();
  const progress = useTransform(scrollY, (y) => Math.min(1, y / Math.max(1, typeof window === "undefined" ? 1 : window.innerHeight)));
  const p = useSpring(progress, { stiffness: 220, damping: 40, mass: 0.4 });
  const photoY = useTransform(p, [0, 1], ["0%", "22%"]);
  const photoScale = useTransform(p, [0, 1], [1, 1.12]);
  const veil = useTransform(p, [0, 0.9], [0, 0.6]);
  const lineA = useTransform(p, [0, 1], ["0vw", "-7vw"]);
  const lineB = useTransform(p, [0, 1], ["0vw", "9vw"]);

  const scrollToContent = () =>
    document.getElementById(AFTER_HERO_ID)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });

  return (
    <section
      ref={ref}
      onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={onTouchEnd}
      className="relative -mt-20 flex min-h-svh w-full flex-col justify-end overflow-hidden bg-[#07150C] text-white"
    >
      <motion.div style={reduce ? undefined : { y: photoY, scale: photoScale }} className="absolute inset-0">
        <HeroStage active={active} previous={previous} alts={alts} />
      </motion.div>

      {/* Contraste du menu et du texte, quelle que soit la photo */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/65 to-transparent" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(4,14,8,0.94)_0%,rgba(4,14,8,0.8)_32%,rgba(4,14,8,0.5)_60%,transparent_90%)]"
      />
      <motion.div aria-hidden style={{ opacity: reduce ? 0 : veil }} className="pointer-events-none absolute inset-0 bg-[#07150C]" />

      <div className="relative z-10 w-full px-6 pb-16 pt-28 lg:px-12 lg:pb-[4.5rem]">
        <div className="hero-fade w-fit" style={{ animationDelay: "0.9s" }}>
          <IdentityCard data-hero-card className="w-fit origin-left scale-[0.8] md:scale-90" />
        </div>

        <h1 className="mt-4 font-serif lg:mt-6">
          <span className="sr-only">{`${t("title_prefix")} ${words[0]}`}</span>
          <span aria-hidden className="block">
            <motion.span style={reduce ? undefined : { x: lineA }} className="hero-mask block">
              <span
                className="hero-rise block text-[clamp(1.5rem,3.5vw,3.5rem)] font-medium leading-[1.15] tracking-[-0.01em] text-white/90"
                style={{ animationDelay: "0.25s" }}
              >
                {t("title_prefix")}
              </span>
            </motion.span>
            {/* Tous les mots occupent la même case : rien ne bouge autour quand il change. */}
            <motion.span
              style={reduce ? undefined : { x: lineB }}
              className="grid text-[clamp(2.9rem,8.8vw,9.5rem)] font-semibold leading-[1.02] tracking-[-0.035em]"
            >
              {words.slice(0, count).map((word, i) => (
                <span
                  key={word}
                  data-state={i === active ? (previous === null ? "intro" : "in") : i === previous ? "out" : "off"}
                  className="hero-word hero-mask col-start-1 row-start-1 self-start"
                >
                  <span className="block">{word}</span>
                </span>
              ))}
            </motion.span>
          </span>
        </h1>

        <div className="hero-fade mt-5 flex flex-col gap-8 lg:mt-7 lg:flex-row lg:items-end lg:justify-between" style={{ animationDelay: "0.75s" }}>
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-10">
            <p className="max-w-md text-[15px] leading-relaxed text-white/85 text-pretty">{t("institutional_description")}</p>
            <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href="/publications"
                className="group/cta inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-white px-5 py-3.5 text-[13px] font-bold text-[#0E3B22] transition-colors hover:bg-[#DCFCE7] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                {t("discover")}
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" />
              </Link>
              <Link
                href="/about"
                className="whitespace-nowrap py-2 text-[13px] font-bold text-white underline decoration-white/40 decoration-1 underline-offset-[6px] transition-colors hover:decoration-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {tCta("about")}
              </Link>
            </div>
          </div>

          {latest && (
            <Link
              href={latest.href}
              className="group/latest hidden w-full max-w-sm shrink-0 items-center gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-white xl:flex"
            >
              {latest.image && (
                <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-md">
                  <SafeImage src={latest.image} alt="" fill sizes="80px" className="object-cover transition-transform duration-700 group-hover/latest:scale-110" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-white/75">
                  {t("latest")}
                  {latest.date && <> · {latest.date}</>}
                </span>
                <span className="mt-1 line-clamp-2 block font-serif text-[15px] font-semibold leading-snug underline-offset-4 group-hover/latest:underline">
                  {latest.title}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover/latest:translate-x-1" />
            </Link>
          )}
        </div>

        {/* Chapitres, pause et suite */}
        <div className="hero-fade mt-6 flex items-end gap-4 lg:mt-9 lg:gap-8" style={{ animationDelay: "1s" }}>
          <div role="group" aria-label={t("chapters_label")} className="flex flex-1 gap-2 lg:gap-4">
            {chapters.slice(0, count).map((label, i) => (
              <button
                key={label}
                type="button"
                onClick={() => goTo(i)}
                aria-label={label}
                aria-current={i === active ? "true" : undefined}
                className="group/ch flex min-h-11 flex-1 flex-col justify-end gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span
                  className={`hidden text-[13px] font-medium transition-colors duration-500 md:block ${
                    i === active ? "text-white" : "text-white/65 group-hover/ch:text-white"
                  }`}
                >
                  {label}
                </span>
                <span className="relative mb-1 block h-0.5 w-full overflow-hidden bg-white/30">
                  {i === active && (
                    <span
                      key={active}
                      className="hero-timer absolute inset-0 origin-left bg-white"
                      style={{ animationPlayState: running ? "running" : "paused" }}
                      onAnimationEnd={() => {
                        // `running` protège du cas « mouvement réduit », où une durée nulle ferait tout défiler.
                        if (running) goTo(active + 1);
                      }}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>

          <div className="flex shrink-0 gap-2">
            {!reduce && (
              <button
                type="button"
                onClick={() => setPaused((v) => !v)}
                aria-label={paused ? t("play_slides") : t("pause_slides")}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/35 transition-colors hover:bg-white hover:text-[#0E3B22] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={scrollToContent}
              aria-label={t("scroll")}
              className="group/down flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-white/35 transition-colors hover:bg-white hover:text-[#0E3B22] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover/down:translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
