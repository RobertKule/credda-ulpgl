"use client";

import { useRef } from "react";
import Image from "next/image";
import { m as motion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useTranslations } from "next-intl";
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
 * puis chaque service prend sa place au fil du défilement. Le défilement reste
 * celui du navigateur ; seules l'opacité, l'échelle et la découpe changent.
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

  const clip = useTransform(p, [0, OPEN * 0.85], ["inset(44% 14% 8% 14% round 20px)", "inset(0% 0% 0% 0% round 0px)"]);
  const zoom = useTransform(p, [0, OPEN], [1.25, 1]);
  const headOpacity = useTransform(p, [0, OPEN * 0.45], [1, 0]);
  const headY = useTransform(p, [0, OPEN * 0.45], [0, -60]);
  const shade = useTransform(p, [OPEN * 0.5, OPEN], [0, 1]);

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
              <Photo key={item.title} index={i} count={items.length} progress={p} />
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
                <Texte key={item.title} item={item} index={i} count={items.length} progress={p} />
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

function Photo({ index, count, progress }: { index: number; count: number; progress: MotionValue<number> }) {
  const start = startOf(index, count);
  const end = startOf(index + 1, count);
  // Chaque photo recouvre la précédente, puis recule doucement tant que son texte est lu.
  const opacity = useTransform(progress, [start - 0.03, start + 0.03], [index === 0 ? 1 : 0, 1]);
  const scale = useTransform(progress, [start - 0.03, end], [1.14, 1]);
  return (
    <motion.div style={{ opacity, scale }} className="absolute inset-0 will-change-transform">
      <Image src={PHOTOS[index].src} alt="" fill sizes="(orientation: portrait) 180vw, 100vw" className="object-cover" style={{ objectPosition: PHOTOS[index].position }} />
    </motion.div>
  );
}

function Texte({ item, index, count, progress }: { item: Pilier; index: number; count: number; progress: MotionValue<number> }) {
  const start = startOf(index, count);
  const end = startOf(index + 1, count);
  const last = index === count - 1;
  const range = [start - 0.005, start + 0.04, end - 0.04, end - 0.005];
  const opacity = useTransform(progress, range, [0, 1, 1, last ? 1 : 0]);
  const y = useTransform(progress, range, [48, 0, 0, last ? 0 : -48]);
  return (
    <motion.li style={{ opacity, y }} className="col-start-1 row-start-1 max-w-2xl self-end lg:max-w-4xl">
      <h3 className="font-serif text-3xl font-semibold leading-[1.08] tracking-[-0.02em] sm:text-4xl lg:text-7xl">{item.title}</h3>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-white/90 lg:mt-6 lg:text-xl">{item.desc}</p>
    </motion.li>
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
