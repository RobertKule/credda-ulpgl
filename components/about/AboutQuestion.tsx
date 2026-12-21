"use client";

import { m as motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * En-tête de section sous forme de question, suivi de sa réponse en une phrase.
 *
 * La page « À propos » procède ainsi : une question qu'un visiteur se pose
 * vraiment, puis la réponse, puis de quoi aller plus loin. Le point
 * d'interrogation ondule doucement pour attirer l'œil sans gêner la lecture.
 */
export default function AboutQuestion({
  n,
  question,
  answer,
  dark = false,
  children,
  className = "",
}: {
  n: number;
  question: string;
  answer: string;
  dark?: boolean;
  children?: React.ReactNode;
  className?: string;
}) {
  const t = useTranslations("AboutPage.q");
  const reduce = useReducedMotion();

  // Le « ? » final est isolé pour pouvoir l'animer seul.
  const mark = question.trimEnd().endsWith("?");
  const body = mark ? question.trimEnd().slice(0, -1).trimEnd() : question;
  const words = body.split(" ");

  const ink = dark ? "text-white" : "text-foreground";
  const accent = dark ? "text-emerald-300" : "text-primary";

  return (
    <div data-aq={n} className={`relative mx-auto mb-14 flex max-w-3xl flex-col items-center text-center lg:mb-16 ${className}`}>
      <style>{`@keyframes aq-wiggle{0%,100%{transform:rotate(-7deg) translateY(0)}50%{transform:rotate(7deg) translateY(-6px)}}
@media (prefers-reduced-motion:reduce){.aq-wiggle{animation:none!important}}`}</style>

      {/* Points d'interrogation en filigrane */}
      <span aria-hidden className={`pointer-events-none absolute -left-4 -top-6 select-none font-serif text-[9rem] font-black leading-none sm:-left-16 ${dark ? "text-white/[0.06]" : "text-primary/[0.07]"}`}>?</span>
      <span aria-hidden className={`pointer-events-none absolute -right-2 top-10 select-none font-serif text-[6rem] font-black leading-none sm:-right-14 ${dark ? "text-white/[0.05]" : "text-primary/[0.05]"} rotate-12`}>?</span>

      <motion.span
        initial={{ opacity: 0, scale: 0.8 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: EASE }}
        className={`relative inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.25em] ${
          dark ? "border-white/25 bg-white/10 text-emerald-200" : "border-primary/25 bg-primary/10 text-primary"
        }`}
      >
        {t("label")} {String(n).padStart(2, "0")}
      </motion.span>

      <h2 className={`relative mt-6 font-serif text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl ${ink}`}>
        {words.map((w, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 + i * 0.08, ease: EASE }}
            className="mr-[0.25em] inline-block"
          >
            {w}
          </motion.span>
        ))}
        {mark && (
          <motion.span
            initial={{ opacity: 0, scale: 0.3 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.2 + words.length * 0.08 }}
            className={`inline-block italic ${accent}`}
          >
            <span className="aq-wiggle inline-block origin-bottom" style={reduce ? undefined : { animation: "aq-wiggle 2.6s ease-in-out infinite" }}>
              ?
            </span>
          </motion.span>
        )}
      </h2>

      <motion.div
        data-aq-answer
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.35 + words.length * 0.08, ease: EASE }}
        className={`relative mt-8 max-w-2xl border-l-4 py-1 pl-5 text-left ${dark ? "border-emerald-300/70" : "border-primary/60"}`}
      >
        <span className={`mb-1 block text-[10px] font-black uppercase tracking-[0.3em] ${accent}`}>{t("answerLabel")}</span>
        <p className={`text-base leading-relaxed md:text-lg ${dark ? "text-white/85" : "text-foreground/80"}`}>{answer}</p>
      </motion.div>

      {children}
    </div>
  );
}
