"use client";

import { useState } from "react";
import { m as motion } from "framer-motion";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import SafeImage from "@/components/ui/SafeImage";
import { TEXT_LINK } from "@/components/home/motion";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { Link } from "@/navigation";

export interface LoginSlide {
  id: string;
  slug: string | null;
  title: string;
  image: string;
  date: string | null;
}

const PHOTO = "/images/hero/seanceCredda.jpg";
const FULL = "polygon(0% 0%, 130% 0%, 100% 100%, 0% 100%)";
const NONE = "polygon(0% 0%, 0% 0%, -30% 100%, -30% 100%)";

/**
 * Les dernières publications, à côté du formulaire. Le bord est oblique et
 * chaque photo balaie la précédente en biais, comme les piliers de l'accueil.
 * Sur téléphone, il ne reste qu'un bandeau de photo au-dessus du formulaire.
 */
export default function LoginShowcase({ slides, locale }: { slides: LoginSlide[]; locale: string }) {
  const t = useTranslations("LoginPage.showcase");
  const reduce = usePrefersReducedMotion();
  const [{ index, prev }, setView] = useState<{ index: number; prev: number | null }>({ index: 0, prev: null });
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);

  const items = slides.length > 0 ? slides : [{ id: "photo", slug: null, title: "", image: PHOTO, date: null }];
  const current = items[index];
  const auto = items.length > 1 && !reduce;
  const show = (i: number) => i !== index && setView({ index: i, prev: index });
  const photo = (item: LoginSlide, eager: boolean) => (
    <span className="pilier-drift absolute inset-0 block" data-on={reduce ? "0" : "1"}>
      <SafeImage src={item.image} alt="" fill sizes="(max-width: 1023px) 100vw, 60vw" priority={eager} className="object-cover" />
    </span>
  );

  return (
    <div
      className="absolute inset-0"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {/* La lame verte, puis la photo */}
      <div aria-hidden className="absolute inset-0 bg-[#22804A] [clip-path:polygon(0_0,100%_0,100%_78%,0_100%)] lg:[clip-path:polygon(13%_0,100%_0,100%_100%,0_100%)]" />
      <div className="absolute inset-0 overflow-hidden bg-[#052E16] [clip-path:polygon(0_0,100%_0,100%_70%,0_94%)] lg:[clip-path:polygon(16%_0,100%_0,100%_100%,3%_100%)]">
        {prev !== null && <div className="absolute inset-0">{photo(items[prev], false)}</div>}
        <motion.div
          key={current.id}
          initial={prev === null || reduce ? false : { clipPath: NONE }}
          animate={{ clipPath: FULL }}
          transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
          className="absolute inset-0"
        >
          {photo(current, prev === null)}
        </motion.div>
        <div className="absolute inset-0 hidden bg-[linear-gradient(to_top,rgb(2_20_10/0.97)_0%,rgb(2_20_10/0.93)_38%,rgb(2_20_10/0.25)_68%,transparent)] lg:block" />

        {slides.length > 0 && (
          <div className="absolute inset-x-0 bottom-0 hidden pb-12 pl-[15%] pr-12 text-white lg:block">
            <p className="text-sm text-white/85">
              {t("title")}
              {current.date && ` · ${new Date(current.date).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}`}
            </p>
            <h2 className="mt-3 line-clamp-3 max-w-2xl font-serif text-3xl font-semibold leading-[1.15] tracking-[-0.01em] xl:text-4xl">{current.title}</h2>
            {current.slug && (
              <Link href={`/publications/${current.slug}`} className={`mt-6 ${TEXT_LINK}`}>
                {t("read")}
                <ArrowRight size={16} aria-hidden />
              </Link>
            )}
            {items.length > 1 && (
              <div className="mt-8 flex items-center gap-3">
                {items.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={item.title}
                    aria-pressed={i === index}
                    onClick={() => show(i)}
                    className="group flex h-8 flex-1 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span className="relative block h-0.5 w-full overflow-hidden bg-white/35 transition-colors group-hover:bg-white/60">
                      {i === index && (
                        <span
                          className={`absolute inset-0 origin-left bg-white ${auto ? "hero-timer" : ""}`}
                          style={auto ? { animationDuration: "7s", animationPlayState: paused || held ? "paused" : "running" } : undefined}
                          onAnimationEnd={() => show((index + 1) % items.length)}
                        />
                      )}
                    </span>
                  </button>
                ))}
                {auto && (
                  <button
                    type="button"
                    onClick={() => setPaused(!paused)}
                    aria-label={t(paused ? "play" : "pause")}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/40 transition-colors hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {paused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
