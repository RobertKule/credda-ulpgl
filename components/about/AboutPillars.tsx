"use client";

import { m as motion } from "framer-motion";
import { ArrowDown, ArrowRight, Handshake, Landmark, Microscope, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import SectionArrow from "@/components/about/SectionArrow";
import AboutQuestion from "@/components/about/AboutQuestion";

const EASE = [0.16, 1, 0.3, 1] as const;
const ICONS: LucideIcon[] = [Landmark, Microscope, Handshake];

interface Pillar {
  label: string;
  title: string;
  desc: string;
}

/** Genèse, méthode et rôle du centre : trois cartes centrées, reliées par des flèches. */
export default function AboutPillars() {
  const t = useTranslations("AboutPage.pillars");
  const q = useTranslations("AboutPage.q");
  const items = t.raw("items") as Pillar[];

  return (
    <section className="px-6 pb-12 pt-24 lg:pb-16 lg:pt-32">
      <div className="container mx-auto max-w-6xl">
        <AboutQuestion n={1} question={q("who.question")} answer={q("who.answer")} />

        <ol className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-stretch lg:gap-4">
          {items.map((item, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <li key={item.label} className="flex flex-1 basis-0 flex-col items-center gap-3 lg:flex-row lg:gap-4">
                <motion.article
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: i * 0.14, ease: EASE }}
                  whileHover={{ y: -6, transition: { duration: 0.25 } }}
                  className="group relative flex h-full w-full min-w-0 flex-1 flex-col overflow-hidden rounded-3xl border border-border/60 bg-card shadow-md transition-shadow duration-300 hover:shadow-xl hover:shadow-primary/20 lg:aspect-square"
                >
                  {/* Tête de la carte : l'icône et le mot, centrés */}
                  <header className="relative flex min-h-[132px] flex-col items-center justify-center gap-3 overflow-hidden bg-gradient-to-br from-primary to-emerald-900 px-6 py-6 text-primary-foreground">
                    <span aria-hidden className="pointer-events-none absolute -right-3 -top-6 select-none font-serif text-[7rem] font-black leading-none text-white/10 transition-transform duration-500 group-hover:-translate-x-1 group-hover:scale-110">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                      <Icon size={26} strokeWidth={1.75} />
                    </span>
                    <span className="relative text-xs font-bold uppercase tracking-[0.3em]">{item.label}</span>
                  </header>

                  <div className="relative flex flex-1 flex-col items-center px-6 pb-8 pt-6 text-center">
                    <h3 className="font-serif text-lg font-bold leading-snug text-foreground md:text-xl">{item.title}</h3>
                    <p className="mt-3 text-sm font-light leading-relaxed text-muted-foreground">{item.desc}</p>
                    <span aria-hidden className="absolute inset-x-6 bottom-0 h-[3px] origin-center scale-x-[0.18] rounded-full bg-primary transition-transform duration-500 group-hover:scale-x-100" />
                  </div>
                </motion.article>

                {i < items.length - 1 && (
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-background text-primary"
                    aria-hidden
                  >
                    <ArrowRight size={18} className="hidden lg:block" />
                    <ArrowDown size={18} className="lg:hidden" />
                  </span>
                )}
              </li>
            );
          })}
        </ol>

        <div className="mt-14 flex justify-center">
          <SectionArrow href="#expertises" />
        </div>
      </div>
    </section>
  );
}
