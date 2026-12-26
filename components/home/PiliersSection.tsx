"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { m as motion, useInView, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useTranslations } from "next-intl";
import Pilier3D from "@/components/home/Pilier3D";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

interface Pilier {
  title: string;
  desc: string;
}

/** Une vraie photo du centre par service, dans l'ordre des textes. */
const PHOTOS = [
  { src: "/images/foret.jpeg", position: "50% 35%" },
  { src: "/images/recheche.webp", position: "60% 40%" },
  { src: "/images/about/gouvernement1.jpg", position: "50% 45%" },
  { src: "/images/hero/surlaClinique.jpg", position: "45% 60%" },
];

/** Pause, en hauteurs d'écran, pendant laquelle un panneau reste seul avant l'arrivée du suivant. */
const HOLD = 0.45;
const STEP = 1 + HOLD;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Où en est le panneau `i` : 0 quand il touche le bas de l'écran, 1 quand il s'accroche en haut. */
const arrival = (p: number, i: number, n: number) => clamp(p * n * STEP - i * STEP);

/**
 * « Concrètement, ils font quoi ? » : chaque service est un panneau plein écran
 * qui monte avec la page en s'élargissant, comme un zoom, puis s'accroche en haut
 * par-dessus le précédent. Tout suit le défilement réel.
 */
export default function PiliersSection() {
  const t = useTranslations("HomePage.piliers");
  const items = (t.raw("items") as Pilier[]).slice(0, PHOTOS.length);
  const reduce = usePrefersReducedMotion();

  return reduce ? <StaticPiliers items={items} title={t("title")} subtitle={t("subtitle")} /> : (
    <PiliersScene items={items} title={t("title")} subtitle={t("subtitle")} />
  );
}

function PiliersScene({ items, title, subtitle }: { items: Pilier[]; title: string; subtitle: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const n = items.length;
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end end"] });

  // Le service en cours : il déclenche son texte et son dessin animé.
  const [current, setCurrent] = useState(-1);
  const inView = useInView(ref);
  const active = inView ? current : -1;
  useMotionValueEvent(p, "change", (v) => {
    let i = -1;
    while (i + 1 < n && arrival(v, i + 1, n) > 0.6) i++;
    setCurrent(i);
  });
  // Les repères s'effacent quand un panneau passe, pour ne jamais barrer son titre.
  const marks = useTransform(() => {
    const now = p.get() * n * STEP;
    const k = arrival(p.get(), Math.min(n - 1, Math.floor(now / STEP)), n);
    return now < 0.5 ? 0 : Math.max(1 - k / 0.15, clamp((k - 0.9) / 0.1));
  });

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (el.offsetHeight / (n * STEP)) * (i * STEP + HOLD / 3), behavior: "smooth" });
  };

  return (
    <section id="services" aria-labelledby="services-titre" className="relative bg-background">
      <div className="flex flex-col gap-4 px-6 pb-10 pt-24 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:px-12 lg:pt-36">
        <h2 id="services-titre" className="font-serif text-4xl font-semibold leading-[1.04] tracking-[-0.025em] text-foreground sm:text-5xl lg:text-8xl">
          {title}
        </h2>
        <p className="max-w-md text-base leading-relaxed text-muted-foreground lg:pb-3 lg:text-lg">{subtitle}</p>
      </div>

      <div ref={ref} className="relative">
        <ol>
          {items.map((item, i) => (
            <Panneau key={item.title} item={item} index={i} count={n} progress={p} active={i === active} />
          ))}
        </ol>
        <div className="pointer-events-none absolute inset-0 z-20">
          <motion.div style={{ opacity: marks }} className="sticky top-0 flex h-svh items-end px-6 pb-20 lg:px-12">
            <div className={`flex w-full max-w-xl gap-3 ${current >= 0 ? "pointer-events-auto" : "invisible"}`}>
              {items.map((item, i) => (
                <Repere key={item.title} label={item.title} index={i} count={n} progress={p} onClick={() => goTo(i)} />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Panneau({ item, index, count, progress, active }: { item: Pilier; index: number; count: number; progress: MotionValue<number>; active: boolean }) {
  const enter = () => arrival(progress.get(), index, count);
  const leave = () => (index + 1 < count ? arrival(progress.get(), index + 1, count) : 0);
  // La photo avance moins vite que son panneau, puis s'éloigne quand le suivant la recouvre.
  const y = useTransform(() => `${((1 - enter()) * -10 - leave() * 8).toFixed(2)}%`);
  const scale = useTransform(() => 1.12 - 0.12 * enter());
  // Le panneau entier arrive étroit et s'élargit. Agrandi depuis son bord haut, il couvre toujours le bas de l'écran.
  const zoom = useTransform(() => 0.55 + 0.45 * enter());
  const dim = useTransform(() => leave() * 0.65);
  const textOpacity = useTransform(() => 1 - clamp((leave() - 0.1) / 0.45));
  const textY = useTransform(() => leave() * -90);

  return (
    <>
      <motion.li style={{ scale: zoom, transformOrigin: "50% 0%" }} className="sticky top-0 h-svh bg-[#07150C] text-white shadow-[0_0_90px_rgba(0,0,0,0.55)]">
        <div className="absolute inset-0 overflow-hidden">
          <motion.div style={{ y, scale }} className="absolute inset-x-0 -inset-y-[14%]">
            <div data-on={active ? "1" : "0"} className="pilier-drift absolute inset-0">
              <Image src={PHOTOS[index].src} alt="" fill sizes="(orientation: portrait) 200vw, 120vw" className="object-cover" style={{ objectPosition: PHOTOS[index].position }} />
            </div>
          </motion.div>
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/10 lg:bg-gradient-to-r lg:from-black/85 lg:via-black/55 lg:to-black/5" />
          <motion.div style={{ opacity: textOpacity, y: textY }} className="absolute inset-0 flex flex-col justify-end px-6 pb-40 lg:px-12">
            <Texte item={item} index={index} active={active} />
          </motion.div>
          <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-black" />
        </div>
      </motion.li>
      <li aria-hidden style={{ height: `${HOLD * 100}svh` }} />
    </>
  );
}

function Texte({ item, index, active }: { item: Pilier; index: number; active: boolean }) {
  return (
    <div data-on={active ? "1" : "0"} className="max-w-2xl lg:max-w-4xl">
      <Pilier3D index={index} active={active} />
      <h3 className="mt-3 font-serif text-3xl font-semibold leading-[1.08] tracking-[-0.02em] sm:text-4xl lg:mt-4 lg:text-7xl">
        <span className="sr-only">{item.title}</span>
        <span aria-hidden>
          {item.title.split(" ").map((word, i) => (
            <span key={i} className="pilier-word">
              <span style={{ "--d": `${0.1 + i * 0.05}s` } as React.CSSProperties}>{word}</span>
            </span>
          ))}
        </span>
      </h3>
      <p className="pilier-desc mt-4 max-w-xl text-base leading-relaxed text-white/90 lg:mt-6 lg:text-xl">{item.desc}</p>
    </div>
  );
}

function Repere({ label, index, count, progress, onClick }: { label: string; index: number; count: number; progress: MotionValue<number>; onClick: () => void }) {
  const scaleX = useTransform(() => clamp((progress.get() * count * STEP - index * STEP - 0.6) / (index + 1 < count ? STEP : HOLD + 0.4)));
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="group flex-1 py-4 focus:outline-none"
    >
      <span className="block h-1 overflow-hidden rounded-full bg-white/30 transition-colors group-hover:bg-white/50 group-focus-visible:ring-2 group-focus-visible:ring-white">
        <motion.span style={{ scaleX }} className="block h-full origin-left bg-white" />
      </span>
    </button>
  );
}

/** Mouvement réduit : les mêmes photos et textes, simplement l'un après l'autre. */
function StaticPiliers({ items, title, subtitle }: { items: Pilier[]; title: string; subtitle: string }) {
  return (
    <section id="services" aria-labelledby="services-titre" className="bg-background px-6 py-20 lg:py-28">
      <div className="lg:px-6">
        <h2 id="services-titre" className="font-serif text-5xl font-semibold tracking-[-0.025em] text-foreground lg:text-7xl">{title}</h2>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">{subtitle}</p>
        <ol className="mt-12 space-y-12">
          {items.map((item, i) => (
            <li key={item.title} className="grid items-center gap-6 md:grid-cols-2 md:gap-12">
              <div className="relative aspect-[3/2] overflow-hidden">
                <Image src={PHOTOS[i].src} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-bold text-foreground lg:text-3xl">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{item.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
