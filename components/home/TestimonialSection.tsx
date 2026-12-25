"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import SafeImage from "@/components/ui/SafeImage";
import { RiseTitle } from "@/components/home/motion";

export interface Testimonial {
  name: string;
  role: string;
  image: string;
  text: string;
  location?: string;
}

/** Une citation à la fois, en grand. On choisit la personne pour lire ses mots. */
export default function TestimonialSection({ testimonials = [] }: { testimonials: Testimonial[] }) {
  const t = useTranslations("HomePage.testimonials");
  const [active, setActive] = useState(0);
  const list = testimonials.slice(0, 3);
  if (!list.length) return null;

  return (
    <section id="testimonials" className="bg-[#EDF3EE] px-6 py-24 text-[#0B2415] dark:bg-[#0B1A11] dark:text-white lg:px-12 lg:py-32">
      <RiseTitle text={t("title_center")} className="text-2xl lg:text-3xl" />

      {/* Les citations partagent la même case : la page ne bouge pas quand on change. */}
      <div className="mt-8 grid lg:mt-12" aria-live="polite">
        {list.map((item, i) => (
          <blockquote
            key={item.name}
            aria-hidden={i !== active}
            className={`col-start-1 row-start-1 max-w-[34ch] font-serif text-[clamp(1.55rem,3.7vw,4rem)] font-medium leading-[1.2] tracking-[-0.02em] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] lg:max-w-none ${
              i === active ? "visible translate-y-0 opacity-100 delay-150" : "invisible translate-y-6 opacity-0"
            }`}
          >
            {item.text}
          </blockquote>
        ))}
      </div>

      <div className="mt-12 grid gap-2 md:grid-cols-3 md:gap-8 lg:mt-20">
        {list.map((item, i) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`flex items-center gap-4 border-t-2 py-4 text-left transition-[border-color,opacity] duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-current md:py-6 ${
              i === active ? "border-current" : "border-current/15 opacity-75 hover:opacity-100"
            }`}
          >
            <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full lg:h-16 lg:w-16">
              <SafeImage src={item.image} alt="" fill sizes="64px" className="object-cover object-top" />
            </span>
            <span className="min-w-0">
              <span className="block font-semibold">{item.name}</span>
              <span className="mt-0.5 block text-sm opacity-80">{item.role}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
