"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useInView } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import NomVoyageur from "@/components/home/NomVoyageur";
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
 * Une personne à la fois, en plein écran : son visage derrière, sa phrase dans une
 * bulle qui s'écrit comme si elle parlait. Les autres attendent sur le côté : un clic
 * les appelle, sinon le tour avance seul. Il s'arrête au survol, au clavier ou avec le
 * bouton, et n'avance pas si la personne a demandé moins de mouvement.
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

  const next = (active + 1) % list.length;
  const others = list.slice(1).map((_, k) => (active + 1 + k) % list.length);
  const hold = {
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setHover(true),
    onPointerLeave: () => setHover(false),
  };

  return (
    <section ref={ref} id="testimonials" className="relative isolate flex min-h-svh flex-col overflow-hidden bg-[#07150C] px-6 pb-20 pt-16 text-white lg:h-svh lg:min-h-[44rem] lg:px-12 lg:pb-24 lg:pt-28">
      {/* Le décor : la même photo, floutée, remplit l'écran. Une petite photo ne paraît donc jamais étirée. */}
      <div aria-hidden className="absolute inset-0 -z-20">
        {list.map((item, i) => (
          <div key={item.name} className={`absolute inset-0 transition-opacity duration-1000 ${i === active ? "opacity-100" : "opacity-0"}`}>
            <Image src={item.image} alt="" fill sizes="96px" className="scale-125 object-cover blur-2xl" />
          </div>
        ))}
        <div className="absolute inset-0 bg-[#07150C]/55" />
      </div>

      <NomVoyageur className="text-white/15" />

      {/* Le visage, en grand, fondu dans le décor */}
      <div aria-hidden className="temoin-visage absolute inset-x-0 top-24 -z-10 aspect-square max-h-[64svh] w-full lg:inset-x-auto lg:right-[7vw] lg:top-0 lg:h-full lg:max-h-none lg:w-auto">
        {list.map((item, i) => (
          <div
            key={item.name}
            className={`absolute inset-0 transition-[opacity,transform] duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${i === active ? "scale-[1.06] opacity-100" : "scale-[1.16] opacity-0"}`}
          >
            <Image src={item.image} alt="" fill sizes="(max-width: 1024px) 100vw, 65vw" className="object-cover object-top" />
          </div>
        ))}
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-black/45 via-transparent to-black/60" />

      <div className="flex items-center justify-between gap-6">
        <RiseTitle text={t("title_center")} className="text-2xl lg:text-4xl" />
        {!reduce && list.length > 1 && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? j("play") : j("pause")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/50 bg-black/25 transition-colors hover:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        )}
      </div>

      <div className="mt-[min(74vw,48svh)] flex flex-1 flex-col gap-8 lg:mt-0 lg:flex-row lg:items-center lg:justify-between">
        {/* Les bulles partagent la même case : la page ne bouge pas quand on change. */}
        <div className="grid lg:w-[42vw] lg:max-w-[46rem]" aria-live={auto ? "off" : "polite"} {...hold}>
          {list.map((item, i) => (
            <figure
              key={item.name}
              aria-hidden={i !== active}
              className={`temoin-bulle relative col-start-1 row-start-1 self-start rounded-[2rem] bg-white p-6 text-[#0B2415] shadow-[0_24px_70px_rgba(0,0,0,0.4)] lg:self-center lg:rounded-[3rem] lg:p-[clamp(2rem,3vw,3.25rem)] ${
                i === active ? "visible scale-100 opacity-100 delay-300" : "invisible scale-75 opacity-0"
              }`}
            >
              <blockquote className="font-serif text-lg font-medium leading-[1.4] tracking-[-0.01em] lg:text-[clamp(1.3rem,1.85vw,2.1rem)] lg:leading-[1.35]">
                {item.text.split(" ").map((word, k) => (
                  <span key={k} className={i === active && !reduce ? "temoin-mot" : undefined} style={{ animationDelay: `${0.6 + k * 0.055}s` }}>
                    {word}{" "}
                  </span>
                ))}
              </blockquote>
              <figcaption className="mt-5 lg:mt-8">
                <span className="block font-semibold lg:text-lg">{item.name}</span>
                <span className="mt-0.5 block text-sm text-[#0B2415]/75">{item.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        {others.length > 0 && (
          <div
            className="flex gap-4 lg:w-[clamp(9rem,11.5vw,12rem)] lg:shrink-0 lg:flex-col lg:gap-5"
            {...hold}
            onFocusCapture={(e) => setFocus(e.target.matches(":focus-visible"))}
            onBlurCapture={() => setFocus(false)}
          >
            {others.map((i, place) => (
              <button
                key={place}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`${list[i].name}, ${list[i].role}`}
                className="group relative aspect-square min-w-0 flex-1 overflow-hidden rounded-2xl text-left shadow-[0_16px_40px_rgba(0,0,0,0.4)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black lg:aspect-[5/6] lg:flex-none"
              >
                <span key={list[i].name} className="hero-fade absolute inset-0">
                  <Image src={list[i].image} alt="" fill sizes="(max-width: 1024px) 45vw, 12vw" className="scale-[1.06] object-cover object-top transition-transform duration-700 group-hover:scale-[1.13]" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                  <span className="absolute inset-x-3 bottom-3.5 text-sm font-semibold leading-tight">{list[i].name}</span>
                </span>
                {/* Le temps restant avant que la suivante prenne la parole */}
                {i === next && auto && (
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
                    <span
                      key={active}
                      className="hero-timer absolute inset-0 origin-left bg-white"
                      style={{ animationDuration: "10s", animationPlayState: running ? "running" : "paused" }}
                      onAnimationEnd={() => setActive(next)}
                    />
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
