"use client";

import { useLayoutEffect, useRef, useState } from "react";
import SafeImage from "@/components/ui/SafeImage";
import { useInView } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import NomVoyageur from "@/components/home/NomVoyageur";
import { RiseTitle } from "@/components/home/motion";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

const FACE = "(max-width: 1024px) 100vw, 64vw";

export interface Testimonial {
  name: string;
  role: string;
  image: string;
  text: string;
  location?: string;
}

/** Durée du changement de personne, en ms. Le trajet occupe les 80 premiers pour cent. */
const SWAP = 1500;
const GLIDE = "cubic-bezier(0.7, 0, 0.15, 1)";
/** Les vignettes, dans l'ordre : les personnes qui suivent celle qui parle. */
const waiting = (active: number, n: number) => Array.from({ length: Math.max(0, n - 1) }, (_, k) => (active + 1 + k) % n);

/**
 * Celle qui a fini rétrécit et va se ranger dans sa vignette ; la suivante sort de la
 * sienne et grandit jusqu'à la place principale ; la troisième change de vignette.
 * Seuls la position, l'échelle, la découpe et l'opacité bougent.
 */
function playSwap(root: HTMLElement, from: number, to: number, n: number) {
  const all = (name: string) => [...root.querySelectorAll<HTMLElement>(`[data-temoin="${name}"]`)];
  const [slots, flyers, faces] = [all("vignette"), all("vol"), all("visage")];
  if (slots.length < n - 1 || flyers.length < n || !flyers[0].animate) return;
  for (const el of [...slots, ...flyers, ...faces]) el.getAnimations().forEach((a) => a instanceof CSSTransition || a.cancel());

  const place = flyers[0].getBoundingClientRect();
  const boxes = slots.map((el) => el.getBoundingClientRect());
  const before = waiting(from, n);
  const after = waiting(to, n);
  const wide = window.matchMedia("(min-width: 1024px)").matches;
  // La copie qui vole a des bords nets : on la coupe là où le grand visage se fond dans le décor.
  const large = { transform: "none", clipPath: wide ? "inset(0% 16% 0% 16% round 0px)" : "inset(8% 7% 18% 7% round 0px)" };
  const small = (box: DOMRect) => {
    const k = box.height / place.height;
    const side = Math.max(0, (1 - box.width / box.height) * 50);
    return {
      transform: `translate(${box.left + box.width / 2 - box.height / 2 - place.left}px, ${box.top - place.top}px) scale(${k})`,
      clipPath: `inset(0% ${side}% 0% ${side}% round ${16 / k}px)`,
    };
  };
  const run = (el: HTMLElement, frames: Keyframe[]) => el.animate(frames, { duration: SWAP, fill: "backwards" });

  const home = small(boxes[after.indexOf(from)]);
  run(flyers[from], [{ ...large, easing: GLIDE }, { ...home, offset: 0.8 }, home]);
  run(flyers[from], [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.82 }, { opacity: 0 }]);
  flyers[from].style.zIndex = "20";
  run(faces[from], [{ opacity: 1 }, { opacity: 0, offset: 0.16 }, { opacity: 0 }]);
  run(slots[after.indexOf(from)], [{ opacity: 0 }, { opacity: 0, offset: 0.74 }, { opacity: 1, offset: 0.82 }, { opacity: 1 }]);

  run(flyers[to], [{ ...small(boxes[before.indexOf(to)]), easing: GLIDE }, { ...large, offset: 0.8 }, large]);
  run(flyers[to], [{ opacity: 1 }, { opacity: 1, offset: 0.72 }, { opacity: 0 }]);
  flyers[to].style.zIndex = "-10";
  run(faces[to], [{ opacity: 0 }, { opacity: 0, offset: 0.56 }, { opacity: 1, offset: 0.74 }, { opacity: 1 }]);

  after.forEach((person, k) => {
    if (person === from) return;
    const [a, b] = [boxes[before.indexOf(person)], boxes[k]];
    run(slots[k], [{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)`, easing: GLIDE }, { transform: "none", offset: 0.8 }, { transform: "none" }]);
  });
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

  const count = list.length;
  const shown = useRef(active);
  useLayoutEffect(() => {
    const from = shown.current;
    shown.current = active;
    if (from !== active && !reduce && ref.current) playSwap(ref.current, from, active, count);
  }, [active, count, reduce]);
  if (!list.length) return null;

  const next = (active + 1) % list.length;
  const others = waiting(active, count);
  const hold = {
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setHover(true),
    onPointerLeave: () => setHover(false),
  };

  return (
    <section ref={ref} id="testimonials" className="relative isolate flex min-h-svh flex-col overflow-hidden bg-[#07150C] px-6 pb-20 pt-16 text-white lg:h-svh lg:min-h-[44rem] lg:px-12 lg:pb-24 lg:pt-28">
      {/* Le décor : la même photo, floutée, remplit l'écran. Une petite photo ne paraît donc jamais étirée. */}
      <div aria-hidden className="absolute inset-0 -z-20">
        {list.map((item, i) => (
          <div key={item.name} className={`absolute inset-0 transition-opacity duration-[1400ms] motion-reduce:transition-none ${i === active ? "opacity-100" : "opacity-0"}`}>
            <SafeImage src={item.image} alt="" fill sizes="96px" className="scale-125 object-cover blur-2xl" />
          </div>
        ))}
        <div className="absolute inset-0 bg-[#07150C]/55" />
      </div>

      <NomVoyageur className="text-white/15" />

      {/* Le visage, en grand, fondu dans le décor */}
      <div aria-hidden className="temoin-place temoin-fondu absolute -z-10">
        {list.map((item, i) => (
          <div
            key={item.name}
            data-temoin="visage"
            className={`absolute inset-0 overflow-hidden ${i === active ? "opacity-100" : "opacity-0"}`}
          >
            <SafeImage src={item.image} alt="" fill sizes={FACE} className="scale-[1.06] object-cover object-top" />
          </div>
        ))}
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-black/45 via-transparent to-black/60" />

      {/* Les copies qui voyagent entre la grande place et les vignettes, visibles seulement pendant le changement */}
      {!reduce &&
        list.map((item) => (
          <div key={item.name} aria-hidden data-temoin="vol" className="temoin-place pointer-events-none absolute origin-top-left overflow-hidden opacity-0">
            <SafeImage src={item.image} alt="" fill sizes={FACE} className="scale-[1.06] object-cover object-top" />
          </div>
        ))}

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

      <div className="temoin-suite flex flex-1 flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        {/* Les bulles partagent la même case : la page ne bouge pas quand on change. */}
        <div className="grid lg:w-[36vw]" aria-live={auto ? "off" : "polite"} {...hold}>
          {list.map((item, i) => (
            <figure
              key={item.name}
              aria-hidden={i !== active}
              className={`temoin-bulle relative col-start-1 row-start-1 self-start rounded-[2rem] bg-white p-6 text-[#0B2415] shadow-[0_24px_70px_rgba(0,0,0,0.4)] lg:self-center lg:rounded-[3rem] lg:p-[clamp(1.5rem,2.6vw,3.25rem)] ${
                i === active ? "visible scale-100 opacity-100" : "invisible scale-75 opacity-0"
              }`}
            >
              <blockquote className="font-serif text-lg font-medium leading-[1.4] tracking-[-0.01em] lg:text-[clamp(1.1rem,1.55vw,2.1rem)] lg:leading-[1.35]">
                {item.text.split(" ").map((word, k) => (
                  <span key={k} className={i === active && !reduce ? "temoin-mot" : undefined} style={{ animationDelay: `${1.1 + k * 0.055}s` }}>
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
                data-temoin="vignette"
                type="button"
                onClick={() => setActive(i)}
                aria-label={`${list[i].name}, ${list[i].role}`}
                className="group relative aspect-square min-w-0 flex-1 overflow-hidden rounded-2xl text-left shadow-[0_16px_40px_rgba(0,0,0,0.4)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black lg:aspect-[5/6] lg:flex-none"
              >
                <span className="absolute inset-0">
                  {/* Les photos sont toutes prêtes : la vignette change de personne sans clignoter. */}
                  {list.map((item, k) => (
                    <SafeImage key={item.name} src={item.image} alt="" fill sizes="(max-width: 1024px) 45vw, 12vw" className={`scale-[1.06] object-cover object-top transition-transform duration-700 group-hover:scale-[1.13] ${k === i ? "" : "opacity-0"}`} />
                  ))}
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
