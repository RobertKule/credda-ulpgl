"use client";

import { useEffect, useRef, useState } from "react";
import { animate, m as motion, useMotionValue, useTransform } from "framer-motion";
import { Check, ChevronsRight, Mail } from "lucide-react";
import { useRouter } from "@/navigation";

const KNOB = 60; // diamètre de la manette, en px
const PAD = 6; // marge entre la manette et le bord de la piste
const THRESHOLD = 0.72; // part de la course à partir de laquelle l'interrupteur « s'enclenche »

interface ContactSwitchProps {
  label: string;
  onLabel: string;
  hint: string;
  href: string;
}

/**
 * Bouton en forme d'interrupteur : on fait glisser la manette (ou on appuie,
 * ou on valide au clavier) pour « allumer » la piste, puis on est conduit à la
 * page de contact. C'est un vrai `role="switch"`, utilisable sans souris.
 */
export default function ContactSwitch({ label, onLabel, hint, href }: ContactSwitchProps) {
  const router = useRouter();
  const trackRef = useRef<HTMLDivElement>(null);
  const [max, setMax] = useState(220);
  const [on, setOn] = useState(false);
  const timer = useRef<number | null>(null);

  const x = useMotionValue(0);
  const progress = useTransform(x, (v) => (max > 0 ? Math.min(1, Math.max(0, v / max)) : 0));
  const fillWidth = useTransform(x, (v) => v + KNOB + PAD * 2);
  const labelOpacity = useTransform(progress, [0, 0.45], [1, 0]);
  const onOpacity = useTransform(progress, [0.55, 0.95], [0, 1]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const apply = () => setMax(Math.max(0, el.clientWidth - KNOB - PAD * 2));
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  const engage = () => {
    if (on) return;
    setOn(true);
    animate(x, max, { type: "spring", stiffness: 260, damping: 26 });
    timer.current = window.setTimeout(() => router.push(href), 700);
  };

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div
        ref={trackRef}
        className={`relative h-[72px] w-full max-w-md overflow-hidden rounded-full border transition-shadow duration-500 ${
          on ? "border-primary shadow-[0_0_50px_-4px] shadow-primary/60" : "border-border bg-muted/60 shadow-inner dark:bg-white/5"
        }`}
      >
        {/* Piste allumée : suit la manette */}
        <motion.div
          aria-hidden
          style={{ width: fillWidth }}
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary/80 to-primary"
        />

        {/* Texte au repos */}
        <motion.span
          aria-hidden
          style={{ opacity: labelOpacity }}
          className="pointer-events-none absolute inset-y-0 left-[84px] right-5 flex items-center justify-between gap-2 text-[11px] font-black uppercase tracking-[0.25em] text-foreground md:text-xs"
        >
          {label}
          <motion.span
            animate={{ x: [0, 6, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="text-primary"
          >
            <ChevronsRight size={20} />
          </motion.span>
        </motion.span>

        {/* Texte une fois enclenché */}
        <motion.span
          aria-hidden
          style={{ opacity: onOpacity }}
          className="pointer-events-none absolute inset-y-0 left-6 flex items-center text-[11px] font-black uppercase tracking-[0.25em] text-white md:text-xs"
        >
          {onLabel}
        </motion.span>

        {/* Manette */}
        <motion.button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={label}
          drag={on ? false : "x"}
          dragConstraints={{ left: 0, right: max }}
          dragElastic={0.04}
          dragMomentum={false}
          style={{ x, width: KNOB, height: KNOB, left: PAD, top: PAD }}
          onDragEnd={() => {
            if (x.get() >= max * THRESHOLD) engage();
            else animate(x, 0, { type: "spring", stiffness: 320, damping: 28 });
          }}
          onTap={engage}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              engage();
            }
          }}
          whileHover={on ? undefined : { scale: 1.06 }}
          whileTap={on ? undefined : { scale: 0.96 }}
          className="absolute flex cursor-grab touch-none items-center justify-center rounded-full bg-white text-primary shadow-[0_8px_24px_-6px_rgba(0,0,0,0.45)] ring-1 ring-black/5 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/40 active:cursor-grabbing"
        >
          {on ? <Check size={26} strokeWidth={2.5} /> : <Mail size={24} strokeWidth={2} />}
        </motion.button>
      </div>
      <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-muted-foreground">{hint}</p>
    </div>
  );
}
