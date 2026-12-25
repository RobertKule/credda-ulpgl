"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { m as motion, useInView, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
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

/** Part du défilement réservée à l'ouverture de la photo ; le reste se partage entre les services. */
const OPEN = 0.18;
const startOf = (i: number, n: number) => OPEN + (i * (1 - OPEN)) / n;

/**
 * « Concrètement, ils font quoi ? » : la photo s'ouvre jusqu'à remplir l'écran,
 * puis chaque service balaie le précédent en oblique, tantôt depuis la droite,
 * tantôt depuis la gauche. Le défilement reste celui du navigateur.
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
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // Progression amortie : le mouvement glisse sans que le défilement soit détourné.
  // Elle évite aussi que le navigateur anime seul l'opacité, mal calée sur une zone épinglée.
  const p = useSpring(scrollYProgress, { stiffness: 220, damping: 40, mass: 0.4 });

  const clip = useTransform(p, [0, OPEN * 0.85], ["polygon(14% 51%, 86% 43%, 86% 88%, 14% 96%)", "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)"]);
  const zoom = useTransform(p, [0, OPEN], [1.25, 1]);
  const headOpacity = useTransform(p, [0, OPEN * 0.45], [1, 0]);
  const headY = useTransform(p, [0, OPEN * 0.45], [0, -60]);
  const shade = useTransform(p, [OPEN * 0.5, OPEN], [0, 1]);

  // Le service en cours : il déclenche son texte et son dessin animé.
  const [current, setCurrent] = useState(-1);
  const inView = useInView(ref);
  const active = inView ? current : -1;
  useMotionValueEvent(p, "change", (v) => {
    const n = items.length;
    const i = v < OPEN * 0.8 ? -1 : Math.min(n - 1, Math.max(0, Math.floor(((v + 0.012 - OPEN) / (1 - OPEN)) * n)));
    setCurrent(i);
  });

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const at = startOf(i, items.length) + (0.5 * (1 - OPEN)) / items.length;
    window.scrollTo({ top: top + at * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
  };

  return (
    <section ref={ref} id="services" aria-labelledby="services-titre" className="relative h-[480vh] bg-background">
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.div style={{ opacity: headOpacity, y: headY }} className="absolute inset-x-0 top-[13%] z-0 flex flex-col gap-3 lg:top-[14%] px-6 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:px-12">
          <h2 id="services-titre" className="font-serif text-4xl font-semibold leading-[1.04] tracking-[-0.025em] text-foreground sm:text-5xl lg:text-8xl">
            {title}
          </h2>
          <p className="max-w-md text-base leading-relaxed text-muted-foreground lg:pb-3 lg:text-lg">{subtitle}</p>
        </motion.div>

        <motion.div style={{ clipPath: clip }} className="absolute inset-0 z-10 bg-[#07150C]">
          <motion.div style={{ scale: zoom }} className="absolute inset-0">
            {items.map((item, i) => (
              <Photo key={item.title} index={i} count={items.length} progress={p} active={i === active} />
            ))}
          </motion.div>
          <motion.div
            aria-hidden
            style={{ opacity: shade }}
            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/10 lg:bg-gradient-to-r lg:from-black/85 lg:via-black/55 lg:to-black/5"
          />
        </motion.div>

        <motion.div style={{ opacity: shade }} className="absolute inset-0 z-20 text-white">
          <div className="flex h-full flex-col justify-end px-6 pb-24 lg:px-12">
            <ol className="grid">
              {items.map((item, i) => (
                <Texte key={item.title} item={item} index={i} active={i === active} />
              ))}
            </ol>
            <div className="mt-8 flex max-w-xl gap-3 lg:mt-12">
              {items.map((item, i) => (
                <Repere key={item.title} label={item.title} index={i} count={items.length} progress={p} onClick={() => goTo(i)} />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/** Inclinaison du bord, en % de la largeur. */
const SLANT = 30;
/** Découpe en oblique : `k` va de 0 (rien) à 1 (plein écran), depuis la droite ou la gauche. */
function wipe(k: number, fromLeft: boolean) {
  const low = 100 - k * (100 + SLANT);
  const top = low + SLANT;
  const x = (v: number) => `${(fromLeft ? 100 - v : v).toFixed(2)}%`;
  return `polygon(${x(top)} 0%, ${x(100 + SLANT)} 0%, ${x(100 + SLANT)} 100%, ${x(low)} 100%)`;
}

function Photo({ index, count, progress, active }: { index: number; count: number; progress: MotionValue<number>; active: boolean }) {
  const start = startOf(index, count);
  const first = index === 0;
  const fromLeft = index % 2 === 0;
  const k = useTransform(progress, [start - 0.06, start + 0.035], [first ? 1 : 0, 1]);
  const clipPath = useTransform(k, (v) => wipe(v, fromLeft));
  // Une lame verte précède la photo de quelques pour cent.
  const blade = useTransform(k, (v) => wipe(v === 0 ? 0 : Math.min(1, v + 0.045), fromLeft));
  // La photo glisse à contresens pendant que la découpe avance.
  const x = useTransform(k, [0, 1], [fromLeft ? "-14%" : "14%", "0%"]);
  const rotateY = useTransform(k, [0, 1], [fromLeft ? -16 : 16, 0]);
  const scale = useTransform(k, [0, 1], [1.4, 1]);
  return (
    <>
      {!first && <motion.div aria-hidden style={{ clipPath: blade }} className="absolute inset-0 bg-[#22804A]" />}
      <motion.div style={first ? undefined : { clipPath }} className="absolute inset-0 overflow-hidden">
        <motion.div style={first ? undefined : { x, rotateY, scale, transformPerspective: 1600 }} className="absolute inset-0">
          <div data-on={active ? "1" : "0"} className="pilier-drift absolute inset-0">
            <Image src={PHOTOS[index].src} alt="" fill sizes="(orientation: portrait) 180vw, 110vw" className="object-cover" style={{ objectPosition: PHOTOS[index].position }} />
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}

function Texte({ item, index, active }: { item: Pilier; index: number; active: boolean }) {
  return (
    <li data-on={active ? "1" : "0"} className="col-start-1 row-start-1 max-w-2xl self-end lg:max-w-4xl">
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
    </li>
  );
}

function Repere({ label, index, count, progress, onClick }: { label: string; index: number; count: number; progress: MotionValue<number>; onClick: () => void }) {
  const scaleX = useTransform(progress, [startOf(index, count), startOf(index + 1, count)], [0, 1]);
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
