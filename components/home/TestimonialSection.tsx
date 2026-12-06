"use client";

import React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { m as motion } from "framer-motion";

export interface Testimonial {
  name: string;
  role: string;
  image: string;
  text: string;
  location?: string;
}

/* Cadres colorés alternés, repris des deux accents de l'institution :
   le vert de la charte et le doré des titres. */
const FRAMES = [
  "bg-primary/20 dark:bg-primary/15",
  "bg-[#C9A84C]/25 dark:bg-[#C9A84C]/15",
  "bg-primary/12 dark:bg-primary/10",
];

export default function TestimonialSection({ testimonials = [] }: { testimonials: Testimonial[] }) {
  const t = useTranslations("HomePage");

  if (!testimonials.length) return null;

  return (
    <section className="relative py-24 md:py-32 bg-background overflow-hidden">
      {/* Filigrane institutionnel */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.015] dark:opacity-[0.03]">
        <span className="text-[25vw] font-serif font-black tracking-tighter select-none whitespace-nowrap">
          CREDDA
        </span>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* En-tête */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16 lg:mb-24"
        >
          <p className="text-[11px] font-black uppercase tracking-[0.5em] text-primary mb-4 opacity-80">
            {t("testimonials.badge") ?? "TÉMOIGNAGES"}
          </p>
          <h2 className="text-4xl md:text-6xl font-serif font-black tracking-tighter leading-tight text-foreground">
            {t("testimonials.title_center") ?? "Ils nous font confiance"}
          </h2>
          <div className="h-px w-24 bg-primary mx-auto mt-10 opacity-30" />
        </motion.div>

        {/* Cartes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
          {testimonials.slice(0, 3).map((testimonial, i) => (
            <TestimonialCard key={`${testimonial.name}-${i}`} testimonial={testimonial} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({
  testimonial,
  index,
}: {
  testimonial: Testimonial;
  index: number;
}) {
  return (
    <motion.figure
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`rounded-[2rem] p-2.5 transition-transform duration-500 hover:-translate-y-1.5 ${
        FRAMES[index % FRAMES.length]
      }`}
    >
      {/*
        Carte carrée entièrement occupée par le portrait. Au repos, seul le
        nom se détache sur le bas de l'image ; au survol, l'ombre se renforce
        et le propos tenu apparaît. Le focus clavier déclenche la même
        ouverture, sans quoi le témoignage serait inatteignable sans souris.
      */}
      <div
        tabIndex={0}
        className="group/card relative aspect-square overflow-hidden rounded-[1.6rem] bg-muted shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Image
          src={testimonial.image}
          alt={testimonial.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover object-top transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:scale-[1.04] group-focus/card:scale-[1.04]"
        />

        {/* Ombre de lecture permanente, renforcée à l'ouverture */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/75 to-black/20 opacity-0 transition-opacity duration-500 group-hover/card:opacity-100 group-focus/card:opacity-100" />

        <figcaption className="absolute inset-x-0 bottom-0 z-10 flex max-h-full flex-col justify-end px-6 pb-6 pt-6">
          <p className="text-xl sm:text-2xl font-serif font-bold leading-tight text-white">
            {testimonial.name}
          </p>
          <p className="mt-1 text-xs uppercase tracking-[0.15em] text-white/60">
            {testimonial.role}
          </p>

          {/* Le propos tenu */}
          <blockquote className="max-h-0 overflow-y-auto overscroll-contain pr-1 text-[13px] sm:text-sm font-light leading-relaxed text-white/85 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:mt-4 group-hover/card:max-h-[62%] group-hover/card:opacity-100 group-focus/card:mt-4 group-focus/card:max-h-[62%] group-focus/card:opacity-100">
            {testimonial.text}
          </blockquote>
        </figcaption>
      </div>
    </motion.figure>
  );
}
