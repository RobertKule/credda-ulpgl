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
        Carte carrée. Au repos, le portrait occupe la carte sous forme de
        cercle et seul le nom l'accompagne. Au survol, le cercle s'ouvre
        jusqu'aux bords et un dégradé porte le propos tenu. Le même
        déploiement se produit au focus clavier, faute de quoi le texte
        serait inatteignable sans souris.
      */}
      <div
        tabIndex={0}
        className="group/card relative aspect-square overflow-hidden rounded-[1.6rem] bg-card shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {/* Portrait : cercle au repos, carte entière au survol */}
        <div className="absolute left-1/2 top-[4%] w-[78%] aspect-square -translate-x-1/2 overflow-hidden rounded-full ring-2 ring-primary/15 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:top-0 group-hover/card:w-full group-hover/card:rounded-[1.6rem] group-hover/card:ring-0 group-focus/card:top-0 group-focus/card:w-full group-focus/card:rounded-[1.6rem] group-focus/card:ring-0">
          <Image
            src={testimonial.image}
            alt={testimonial.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-top"
          />
          {/* Dégradé de lecture, apparaissant avec l'ouverture du portrait */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 transition-opacity duration-500 group-hover/card:opacity-100 group-focus/card:opacity-100" />
        </div>

        <figcaption className="absolute inset-x-0 bottom-0 z-10 px-6 pb-6 text-center">
          <p className="text-lg sm:text-xl font-serif font-bold leading-tight text-foreground transition-colors duration-500 group-hover/card:text-white group-focus/card:text-white">
            {testimonial.name}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground transition-colors duration-500 group-hover/card:text-white/70 group-focus/card:text-white/70">
            {testimonial.role}
          </p>

          {/* Le propos tenu */}
          <blockquote className="mx-auto max-h-0 max-w-xs overflow-hidden text-sm font-light leading-relaxed text-white/85 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:mt-3 group-hover/card:max-h-44 group-hover/card:opacity-100 group-focus/card:mt-3 group-focus/card:max-h-44 group-focus/card:opacity-100">
            <span className="line-clamp-6">{testimonial.text}</span>
          </blockquote>
        </figcaption>
      </div>
    </motion.figure>
  );
}
