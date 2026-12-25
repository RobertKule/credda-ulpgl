"use client";

import { m as motion } from "framer-motion";

export const EASE = [0.16, 1, 0.3, 1] as const;
const VIEW = { once: true, margin: "0px 0px -12% 0px" } as const;

/** Titre dont les mots montent l'un après l'autre derrière un masque. */
export function RiseTitle({ text, id, className = "" }: { text: string; id?: string; className?: string }) {
  return (
    <motion.h2
      id={id}
      initial="hidden"
      whileInView="show"
      viewport={VIEW}
      transition={{ staggerChildren: 0.06 }}
      className={`font-serif font-semibold leading-[1.04] tracking-[-0.025em] text-balance ${className}`}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(" ").map((w, i) => (
          <span key={i} className="mr-[0.24em] inline-block overflow-hidden pb-[0.2em] pt-[0.1em] -mb-[0.2em] -mt-[0.1em] align-bottom last:mr-0">
            <motion.span
              variants={{ hidden: { y: "130%" }, show: { y: 0, transition: { duration: 1, ease: EASE } } }}
              className="inline-block"
            >
              {w}
            </motion.span>
          </span>
        ))}
      </span>
    </motion.h2>
  );
}

/** Image qui se découvre de bas en haut pendant que la photo se pose. */
export function ClipReveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div initial="hidden" whileInView="show" viewport={VIEW} className={className}>
      <motion.div
        variants={{
          hidden: { clipPath: "inset(100% 0% 0% 0%)" },
          show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.2, ease: EASE, delay } },
        }}
        className="absolute inset-0 overflow-hidden"
      >
        <motion.div
          variants={{ hidden: { scale: 1.25 }, show: { scale: 1, transition: { duration: 1.6, ease: EASE, delay } } }}
          className="absolute inset-0"
        >
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Lien texte commun à toutes les sections de l'accueil. */
export const TEXT_LINK =
  "inline-flex items-center gap-2 text-[15px] font-semibold underline decoration-current/30 decoration-1 underline-offset-[6px] transition-colors hover:decoration-current focus:outline-none focus-visible:ring-2 focus-visible:ring-current";
