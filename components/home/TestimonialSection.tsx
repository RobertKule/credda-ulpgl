"use client";

import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import SafeImage from "@/components/ui/SafeImage";
import { RiseTitle } from "@/components/home/motion";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

export interface Testimonial {
  name: string;
  role: string;
  image: string;
  text: string;
  location?: string;
}

/**
 * Une citation à la fois, en grand. Elles défilent seules (le trait au-dessus du
 * nom montre le temps restant), s'arrêtent au survol, au clavier ou avec le bouton,
 * et ne défilent pas si la personne a demandé moins de mouvement.
 */
export default function TestimonialSection({ testimonials = [] }: { testimonials: Testimonial[] }) {
  const t = useTranslations("HomePage.testimonials");
  const j = useTranslations("AboutPage.journey");
  const reduce = usePrefersReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "-25% 0px" });
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const list = testimonials.slice(0, 3);
  const auto = !reduce && !paused && list.length > 1;
  const running = auto && inView && !hover && !focus;
  if (!list.length) return null;

  return (
    <section ref={ref} id="testimonials" className="bg-[#EDF3EE] px-6 py-24 text-[#0B2415] dark:bg-[#0B1A11] dark:text-white lg:px-12 lg:py-32">
      <div className="flex items-center justify-between gap-6">
        <RiseTitle text={t("title_center")} className="text-2xl lg:text-3xl" />
        {!reduce && list.length > 1 && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? j("play") : j("pause")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-current/35 transition-colors hover:border-current focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Les citations partagent la même case : la page ne bouge pas quand on change. */}
      <div className="mt-8 grid lg:mt-12" aria-live={auto ? "off" : "polite"} onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)} onPointerLeave={() => setHover(false)}>
        {list.map((item, i) => (
          <blockquote
            key={item.name}
            aria-hidden={i !== active}
            className={`col-start-1 row-start-1 max-w-[34ch] font-serif text-[clamp(1.55rem,3.7vw,4rem)] font-medium leading-[1.2] tracking-[-0.02em] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] lg:max-w-none ${
              i === active ? "visible translate-y-0 opacity-100 delay-150" : "invisible translate-y-6 opacity-0"
            }`}
          >
            {item.text}
          </blockquote>
        ))}
      </div>

      <div
        className="mt-12 flex flex-col gap-2 md:min-h-44 md:flex-row md:gap-8 lg:mt-20 lg:min-h-52"
        onFocusCapture={(e) => setFocus(e.target.matches(":focus-visible"))}
        onBlurCapture={() => setFocus(false)}
      >
        {list.map((item, i) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`relative flex min-w-0 basis-0 items-center gap-4 self-start py-4 text-left transition-[flex-grow,opacity] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-current md:py-6 ${
              i === active ? "md:grow-[2.1] md:gap-6" : "opacity-75 hover:opacity-100 md:grow"
            }`}
          >
            <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 overflow-hidden bg-current/15">
              {i === active && (
                <span
                  className={`absolute inset-0 origin-left bg-current ${auto ? "hero-timer" : ""}`}
                  style={auto ? { animationDuration: "8s", animationPlayState: running ? "running" : "paused" } : undefined}
                  onAnimationEnd={() => setActive((active + 1) % list.length)}
                />
              )}
            </span>
            <span className={`relative shrink-0 overflow-hidden rounded-full transition-[width,height] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${i === active ? "h-24 w-24 md:h-32 md:w-32 lg:h-40 lg:w-40" : "h-14 w-14 lg:h-16 lg:w-16"}`}>
              <SafeImage src={item.image} alt="" fill sizes="160px" className="object-cover object-top" />
            </span>
            <span className="min-w-0">
              <span className={`block font-semibold leading-tight transition-[font-size] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${i === active ? "font-serif text-xl lg:text-3xl" : "text-base"}`}>{item.name}</span>
              <span className="mt-1 block text-sm opacity-80">{item.role}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
