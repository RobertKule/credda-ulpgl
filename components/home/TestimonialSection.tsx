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
      className={`group h-full rounded-[2rem] p-2.5 transition-transform duration-500 hover:-translate-y-1.5 ${
        FRAMES[index % FRAMES.length]
      }`}
    >
      <div className="flex h-full flex-col overflow-hidden rounded-[1.6rem] bg-card shadow-sm">
        {/* Portrait, fondu vers le fond de la carte */}
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-muted/40">
          <Image
            src={testimonial.image}
            alt={testimonial.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-top transition-transform duration-[1200ms] group-hover:scale-[1.03]"
          />
          {/* Dégradé de fusion avec la carte, comme sur un portrait de studio */}
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-card via-card/80 to-transparent" />
        </div>

        {/* Identité et propos */}
        <figcaption className="flex flex-1 flex-col px-7 pb-8 -mt-10 relative z-10">
          <p className="text-xl font-serif font-bold text-foreground leading-tight">
            {testimonial.name}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {testimonial.role}
          </p>
          {testimonial.location && (
            <p className="mt-0.5 text-[11px] uppercase tracking-[0.15em] text-muted-foreground/50">
              {testimonial.location}
            </p>
          )}

          <blockquote className="mt-5 text-sm text-muted-foreground/90 font-light leading-relaxed">
            {testimonial.text}
          </blockquote>
        </figcaption>
      </div>
    </motion.figure>
  );
}
