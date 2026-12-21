// components/home/FAQSection.tsx
"use client";

import React, { useState } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Mail, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";

const EASE = [0.16, 1, 0.3, 1] as const;

interface FAQItem {
  q: string;
  a: string;
}

/**
 * FAQ en deux colonnes : à gauche une introduction qui reste en vue pendant
 * la lecture, avec un accès direct à l'équipe ; à droite les questions,
 * numérotées, dont une seule est ouverte à la fois.
 */
export default function FAQSection() {
  const t = useTranslations("HomePage.faq");
  const items = (t.raw("items") as FAQItem[]) ?? [];
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
      {/* Introduction */}
      <div className="lg:sticky lg:top-32 lg:self-start">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <p className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">{t("badge")}</p>
          <h2 className="mt-4 font-serif text-4xl font-black leading-[1.05] tracking-tight text-foreground md:text-5xl lg:text-6xl">
            {t("title")}
          </h2>
          <div className="mt-6 h-1 w-14 rounded-full bg-primary" aria-hidden />
          <p className="mt-6 max-w-md text-base font-light leading-relaxed text-muted-foreground md:text-lg">{t("subtitle")}</p>

          <div className="mt-10 flex items-start gap-4 rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Mail size={20} />
            </span>
            <div>
              <p className="font-serif text-lg font-bold text-foreground">{t("more.title")}</p>
              <p className="mt-1 text-sm font-light text-muted-foreground">{t("more.text")}</p>
              <Link
                href="/contact"
                className="group mt-3 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-primary hover:underline"
              >
                {t("more.button")}
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Questions */}
      <ul className="space-y-4">
        {items.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <motion.li
              key={idx}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.7, delay: idx * 0.08, ease: EASE }}
              className={`relative overflow-hidden rounded-2xl border transition-all duration-300 ${
                isOpen
                  ? "border-primary/40 bg-card shadow-lg shadow-black/5 dark:shadow-black/30"
                  : "border-border/60 bg-card/50 hover:border-primary/30 hover:bg-card"
              }`}
            >
              {/* Trait vert qui signale la question ouverte */}
              <span
                aria-hidden
                className={`absolute inset-y-0 left-0 w-1 bg-primary transition-transform duration-300 origin-top ${
                  isOpen ? "scale-y-100" : "scale-y-0"
                }`}
              />
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                aria-controls={`faq-reponse-${idx}`}
                id={`faq-question-${idx}`}
                className="flex w-full items-center gap-5 px-6 py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary md:px-8 md:py-6"
              >
                <span
                  aria-hidden
                  className={`font-serif text-2xl font-black tabular-nums transition-colors duration-300 md:text-3xl ${
                    isOpen ? "text-primary" : "text-foreground/20"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span
                  className={`flex-1 text-base font-semibold leading-snug transition-colors duration-300 md:text-lg ${
                    isOpen ? "text-primary" : "text-foreground"
                  }`}
                >
                  {faq.q}
                </span>
                <span
                  aria-hidden
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                    isOpen ? "rotate-45 border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
                  }`}
                >
                  <Plus size={18} />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`faq-reponse-${idx}`}
                    role="region"
                    aria-labelledby={`faq-question-${idx}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <p className="px-6 pb-6 pl-[4.75rem] text-base font-light leading-relaxed text-muted-foreground md:px-8 md:pb-8 md:pl-[5.75rem] md:text-lg">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
