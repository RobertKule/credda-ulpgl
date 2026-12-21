"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  m as motion,
  AnimatePresence,
  animate,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowDown, ArrowRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

const NODE = 92; // diamètre d'un nœud, en px
const SPIN_DEG_PER_MS = 0.012; // 12° par seconde
const LOGOS = [
  { src: "/logocredda.png", alt: "CREDDA" },
  { src: "/logoulpgl.webp", alt: "ULPGL" },
];
const LOGO_SWAP_MS = 3200;

export interface OrbitItem {
  title: string;
  desc: string;
  /** Liste d'outils affichée en puces sous la description. */
  tools?: string[];
}

interface OrbitDiagramProps {
  items: OrbitItem[];
  icons: LucideIcon[];
  idleTitle: string;
  idleHint: string;
  /** Niveau de titre du panneau de texte (le titre de la section est au-dessus). */
  headingLevel?: "h2" | "h3";
  /** Contenu du centre. Sans lui, les logos du CREDDA et de l'ULPGL s'alternent. */
  hub?: ReactNode;
  /** Variante pour un fond photographique : textes clairs, centre translucide. */
  onImage?: boolean;
}

interface NodeProps {
  index: number;
  count: number;
  rot: MotionValue<number>;
  appear: MotionValue<number>;
  radius: MotionValue<number>;
  active: boolean;
  dimmed: boolean;
  onImage: boolean;
  Icon: LucideIcon;
  title: string;
  onEnter: () => void;
  onToggle: () => void;
}

function OrbitNode({
  index,
  count,
  rot,
  appear,
  radius,
  active,
  dimmed,
  onImage,
  Icon,
  title,
  onEnter,
  onToggle,
}: NodeProps) {
  // 0 = sur l'anneau, 1 = au centre.
  const focus = useMotionValue(0);
  useEffect(() => {
    const controls = animate(focus, active ? 1 : 0, { type: "spring", stiffness: 130, damping: 17 });
    return () => controls.stop();
  }, [active, focus]);

  const base = (index * 360) / count - 90;
  const x = useTransform([rot, appear, focus, radius], ([r, a, f, rad]: number[]) =>
    (1 - f) * a * rad * Math.cos(((r + base) * Math.PI) / 180)
  );
  const y = useTransform([rot, appear, focus, radius], ([r, a, f, rad]: number[]) =>
    (1 - f) * a * rad * Math.sin(((r + base) * Math.PI) / 180)
  );
  const scale = useTransform([appear, focus], ([a, f]: number[]) => a * (1 + 0.3 * f));

  return (
    <motion.button
      type="button"
      onMouseEnter={onEnter}
      onFocus={onEnter}
      onClick={onToggle}
      aria-pressed={active}
      aria-label={title}
      style={{
        x,
        y,
        scale,
        opacity: dimmed ? 0.55 : 1,
        width: NODE,
        height: NODE,
        marginLeft: -NODE / 2,
        marginTop: -NODE / 2,
        zIndex: active ? 30 : 20,
      }}
      className={`absolute left-1/2 top-1/2 flex flex-col items-center justify-center rounded-full border text-center shadow-lg transition-[background-color,border-color,box-shadow,opacity] duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 ${
        active
          ? "border-primary bg-primary text-primary-foreground shadow-primary/40"
          : "border-border/60 bg-card text-primary hover:border-primary/60"
      }`}
    >
      <Icon size={active ? 30 : 26} strokeWidth={1.75} />
      {!active && (
        <span className={`pointer-events-none absolute top-full mt-2 w-32 text-[11px] font-semibold leading-tight ${onImage ? "text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.7)]" : "text-foreground/70"}`}>
          {title}
        </span>
      )}
    </motion.button>
  );
}

/**
 * Diagramme circulaire : les éléments tournent sur un anneau ; survol, focus ou
 * clic place l'un d'eux au centre et affiche son texte. Les logos du CREDDA et de
 * l'ULPGL s'alternent au centre tant que rien n'est sélectionné.
 */
export default function OrbitDiagram({
  items,
  icons: ICONS,
  idleTitle,
  idleHint,
  headingLevel = "h2",
  hub,
  onImage = false,
}: OrbitDiagramProps) {
  const Heading = headingLevel;
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();

  const [size, setSize] = useState(440);
  const [active, setActive] = useState<number | null>(null);
  const [logoIdx, setLogoIdx] = useState(0);

  const rot = useMotionValue(0);
  const appear = useMotionValue(0);
  const radius = useMotionValue(160);

  // Le rayon suit la largeur réelle du diagramme.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const apply = () => {
      const w = el.clientWidth;
      setSize(w);
      radius.set(w * 0.36);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, [radius]);

  // Apparition : les nœuds partent du centre et se rangent sur l'anneau.
  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      appear.set(1);
      return;
    }
    const controls = animate(appear, 1, { type: "spring", stiffness: 55, damping: 13, delay: 0.1 });
    return () => controls.stop();
  }, [inView, reduce, appear]);

  // Les deux logos s'échangent au centre tant que le diagramme tourne.
  useEffect(() => {
    if (reduce || active !== null || hub) return;
    const id = setInterval(() => setLogoIdx((i) => (i + 1) % LOGOS.length), LOGO_SWAP_MS);
    return () => clearInterval(id);
  }, [reduce, active, hub]);

  // Rotation continue, suspendue tant qu'un domaine est au centre.
  useAnimationFrame((_, delta) => {
    if (reduce || active !== null) return;
    rot.set(rot.get() + delta * SPIN_DEG_PER_MS);
  });

  const current = active !== null ? items[active] : null;
  const tTitle = onImage ? "text-white" : "text-foreground";
  const tBody = onImage ? "text-white/80" : "text-muted-foreground";
  const tList = onImage ? "text-white/90" : "text-foreground/80";
  const CurrentIcon = active !== null ? ICONS[active % ICONS.length] : null;

  return (
    <div className="flex flex-col items-center justify-center gap-10 lg:flex-row lg:gap-14">
      {/* Panneau de texte */}
      <div className="min-h-[220px] w-full lg:w-[430px] lg:shrink-0" aria-live="polite">
        <AnimatePresence mode="wait">
          {current && CurrentIcon ? (
            <motion.div
              key={`item-${active}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <span className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${onImage ? "bg-white/15 text-white" : "bg-primary/10 text-primary"}`}>
                <CurrentIcon size={22} />
              </span>
              <Heading className={`text-3xl md:text-4xl font-serif font-bold ${tTitle}`}>{current.title}</Heading>
              <p className={`mt-4 text-base font-light leading-relaxed ${tBody}`}>{current.desc}</p>
              {current.tools && current.tools.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {current.tools.map((tool) => (
                    <li key={tool} className={`rounded-full border px-3 py-1 text-[11px] font-medium ${onImage ? "border-white/30 bg-white/10 text-white/90" : "border-border/60 bg-card text-foreground/70"}`}>
                      {tool}
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Heading className={`text-3xl md:text-4xl font-serif font-bold ${tTitle}`}>{idleTitle}</Heading>
              {/* Indication : trait vertical (vert en clair, blanc en sombre) et flèche vers le diagramme */}
              <div className={`relative mt-4 border-l-4 py-1 pl-4 ${onImage ? "border-white" : "border-primary dark:border-white"}`}>
                <p className={`text-base font-light leading-relaxed ${tBody}`}>{idleHint}</p>
                <motion.span
                  aria-hidden
                  animate={{ x: [0, 8, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  className={`absolute -right-14 top-1/2 hidden -translate-y-1/2 items-center lg:flex ${onImage ? "text-white" : "text-primary dark:text-white"}`}
                >
                  <span className="h-px w-6 bg-current opacity-60" />
                  <ArrowRight size={22} strokeWidth={2.25} />
                </motion.span>
              </div>
              <motion.span
                aria-hidden
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className={`mt-3 flex justify-start pl-1 lg:hidden ${onImage ? "text-white" : "text-primary dark:text-white"}`}
              >
                <ArrowDown size={22} strokeWidth={2.25} />
              </motion.span>
              <ul className="mt-6 space-y-2">
                {items.map((it) => (
                  <li key={it.title} className={`flex items-center gap-3 text-sm ${tList}`}>
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${onImage ? "bg-white" : "bg-primary"}`} aria-hidden />
                    {it.title}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Diagramme */}
      <div className="w-full max-w-[460px] lg:shrink-0">
        <div
          ref={wrapRef}
          className="relative mx-auto aspect-square w-full"
          onMouseLeave={() => setActive(null)}
        >
          {/* Anneau qui tourne */}
          <motion.div
            style={{ scale: appear, opacity: appear, width: size * 0.72, height: size * 0.72, marginLeft: -size * 0.36, marginTop: -size * 0.36 }}
            className="absolute left-1/2 top-1/2"
          >
            <motion.div
              className={`h-full w-full rounded-full border-2 border-dashed ${onImage ? "border-white/45" : "border-primary/30"}`}
              style={{ rotate: rot }}
            />
          </motion.div>

          {/* Halo central */}
          <motion.div
            style={{ opacity: appear, width: size * 0.34, height: size * 0.34, marginLeft: -size * 0.17, marginTop: -size * 0.17 }}
            className={`absolute left-1/2 top-1/2 overflow-hidden rounded-full shadow-md ${
              hub ? "bg-black/40 text-white ring-1 ring-white/40 backdrop-blur-md" : "bg-white ring-1 ring-primary/20"
            }`}
            aria-hidden={hub ? undefined : true}
          >
            {hub ? (
              <motion.div
                animate={{ opacity: active === null ? 1 : 0 }}
                transition={{ duration: 0.25 }}
                className="absolute inset-0 flex flex-col items-center justify-center text-center"
              >
                {hub}
              </motion.div>
            ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={LOGOS[logoIdx].src}
                initial={{ opacity: 0, scale: 0.85, rotateY: 90 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                exit={{ opacity: 0, scale: 0.85, rotateY: -90 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-[18%]"
              >
                <Image
                  src={LOGOS[logoIdx].src}
                  alt={LOGOS[logoIdx].alt}
                  fill
                  sizes="120px"
                  className="object-contain"
                />
              </motion.div>
            </AnimatePresence>
            )}
          </motion.div>

          {items.map((it, i) => (
            <OrbitNode
              key={it.title}
              index={i}
              count={items.length}
              rot={rot}
              appear={appear}
              radius={radius}
              active={active === i}
              dimmed={active !== null && active !== i}
              onImage={onImage}
              Icon={ICONS[i % ICONS.length]}
              title={it.title}
              onEnter={() => setActive(i)}
              onToggle={() => setActive((a) => (a === i ? null : i))}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
