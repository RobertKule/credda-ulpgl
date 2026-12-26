"use client";

import { useEffect, useState } from "react";
import { m as motion, useScroll, useTransform } from "framer-motion";
import { usePathname } from "@/navigation";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

/** Même dessin partout : la copie en voyage se pose exactement sur le nom du pied de page. */
export const NOM = "block select-none whitespace-nowrap text-center font-serif text-[22.4vw] font-semibold leading-[0.86] tracking-[-0.045em]";
export const NOM_FINAL = "nom-final";

interface Trajet {
  from: number;
  to: number;
  top: number;
  end: number;
  height: number;
}

/** Trajet du nom, en position à l'écran : il part avec les témoignages et finit à sa place dans le pied de page. */
export function useTrajet(): Trajet | null {
  const reduce = usePrefersReducedMotion();
  const home = usePathname() === "/";
  const [trajet, setTrajet] = useState<Trajet | null>(null);

  useEffect(() => {
    if (!home || reduce) return;
    const measure = () => {
      const start = document.getElementById("testimonials") ?? document.getElementById("faq");
      const final = document.getElementById(NOM_FINAL);
      if (!start || !final) return setTrajet(null);
      const vh = window.innerHeight;
      const to = document.documentElement.scrollHeight - vh;
      const box = final.getBoundingClientRect();
      const next = {
        from: Math.round(start.getBoundingClientRect().top + window.scrollY - vh),
        to,
        top: Math.round(vh * 0.2),
        end: box.top + window.scrollY - to,
        height: box.height,
      };
      setTrajet((old) => (old && Object.keys(next).every((k) => Math.abs(old[k as keyof Trajet] - next[k as keyof Trajet]) < 0.5) ? old : next));
    };
    // La hauteur de la page change quand les sections se chargent ou qu'une question s'ouvre.
    const watch = new ResizeObserver(measure);
    watch.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      watch.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [home, reduce]);

  return home && !reduce ? trajet : null;
}

/**
 * Le grand « CREDDA » vu à travers une section. Chaque section en montre sa propre
 * copie, découpée à ses bords et teintée pour son fond ; toutes sont fixées au même
 * endroit de l'écran, l'œil n'en voit donc qu'une. La section doit être `isolate` :
 * le nom reste derrière son contenu, et ne reçoit ni clic ni lecture d'écran.
 */
export default function NomVoyageur({ className, final = false }: { className: string; final?: boolean }) {
  const trajet = useTrajet();
  return trajet ? <Copie trajet={trajet} className={className} final={final} /> : null;
}

function Copie({ trajet, className, final }: { trajet: Trajet; className: string; final: boolean }) {
  const { from, to, top, end, height } = trajet;
  const { scrollY } = useScroll();
  const y = useTransform(() => top + (end - top) * Math.min(1, Math.max(0, (scrollY.get() - from) / (to - from))));
  // Dans le pied de page, il reste discret sous les liens et ne s'allume qu'en se posant.
  const opacity = useTransform(() => {
    if (!final) return 1;
    const k = Math.min(1, Math.max(0, 1 - (to - scrollY.get()) / (height * 0.4)));
    return 0.16 + 0.84 * k * k;
  });
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 [clip-path:inset(0)]">
      <motion.span style={{ y, opacity }} className={`fixed inset-x-0 top-0 ${NOM} ${className}`}>
        CREDDA
      </motion.span>
    </div>
  );
}
