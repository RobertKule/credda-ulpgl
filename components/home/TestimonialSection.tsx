"use client";

import React, { useState } from "react";
import SafeImage from "@/components/ui/SafeImage";
import { useTranslations } from "next-intl";
import { Quote } from "lucide-react";
import { m as motion } from "framer-motion";

export interface Testimonial {
  name: string;
  role: string;
  image: string;
  text: string;
  location?: string;
}

const EASE = [0.16, 1, 0.3, 1] as const;
const LONG_TEXT = 210; // au-delà, le propos est replié avec « Lire plus »

/**
 * « Ils nous font confiance » : trois témoignages. Le mot CREDDA qui descend
 * derrière eux, puis la bande où il se pose, sont portés par `ConfianceZone`
 * (ils traversent aussi la section de l'équipe). Le bas de la section réserve
 * donc la place de cette bande.
 */
export default function TestimonialSection({ testimonials = [] }: { testimonials: Testimonial[] }) {
  const t = useTranslations("HomePage");

  if (!testimonials.length) return null;

  return (
    <div className="mx-auto max-w-7xl px-6 pb-[calc(var(--band-h)+56px)] pt-24 md:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mb-14 text-center lg:mb-20"
      >
        <p className="mb-4 text-[11px] font-black uppercase tracking-[0.5em] text-primary">{t("testimonials.badge")}</p>
        <h2 className="font-serif text-4xl font-black leading-tight tracking-tighter text-foreground md:text-6xl">
          {t("testimonials.title_center")}
        </h2>
        <div className="mx-auto mt-8 h-px w-24 bg-primary/40" />
      </motion.div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
        {testimonials.slice(0, 3).map((testimonial, i) => (
          <TestimonialCard key={`${testimonial.name}-${i}`} testimonial={testimonial} index={i} />
        ))}
      </div>
    </div>
  );
}

function TestimonialCard({ testimonial, index }: { testimonial: Testimonial; index: number }) {
  const t = useTranslations("HomePage");
  const [open, setOpen] = useState(false);
  const long = testimonial.text.length > LONG_TEXT;

  return (
    <motion.figure
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ delay: index * 0.12, duration: 0.8, ease: EASE }}
      className="group relative flex flex-col rounded-2xl border border-border/60 bg-card/95 p-7 shadow-lg shadow-black/5 backdrop-blur-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-xl dark:shadow-black/30"
    >
      <Quote size={34} className="text-primary/25" aria-hidden />
      <blockquote className={`mt-4 flex-1 text-[15px] font-light leading-relaxed text-foreground/85 ${open ? "" : "line-clamp-6"}`}>
        {testimonial.text}
      </blockquote>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="mt-3 self-start text-[11px] font-bold uppercase tracking-widest text-primary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {open ? t("testimonials.less") : t("research.read_more")}
        </button>
      )}
      <figcaption className="mt-6 flex items-center gap-4 border-t border-border/60 pt-5">
        <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-primary/30 ring-offset-2 ring-offset-card">
          <SafeImage src={testimonial.image} alt={testimonial.name} fill sizes="56px" className="object-cover object-top" />
        </span>
        <span className="min-w-0">
          <span className="block font-serif text-base font-bold leading-tight text-foreground">{testimonial.name}</span>
          <span className="mt-1 block text-[11px] uppercase leading-snug tracking-[0.12em] text-muted-foreground">{testimonial.role}</span>
        </span>
      </figcaption>
    </motion.figure>
  );
}
