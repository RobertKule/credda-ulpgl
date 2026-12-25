"use client";

import { useState } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import { EASE, RiseTitle, TEXT_LINK } from "@/components/home/motion";

interface FAQItem {
  q: string;
  a: string;
}

/** Questions en lignes pleine largeur, une seule ouverte à la fois. */
export default function FAQSection() {
  const t = useTranslations("HomePage.faq");
  const items = (t.raw("items") as FAQItem[]) ?? [];
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="grid gap-x-16 gap-y-12 lg:grid-cols-12">
      <div className="lg:sticky lg:top-32 lg:col-span-4 lg:self-start">
        <RiseTitle text={t("title")} className="text-4xl text-foreground lg:text-6xl" />
        <p className="mt-8 max-w-[34ch] text-base leading-relaxed text-muted-foreground">
          {t("more.title")} {t("more.text")}
        </p>
        <Link href="/contact" className={`${TEXT_LINK} mt-3 text-foreground`}>
          {t("more.button")}
          <ArrowUpRight size={17} />
        </Link>
      </div>

      <ul className="border-b border-foreground/20 lg:col-span-8">
        {items.map((faq, i) => {
          const isOpen = open === i;
          return (
            <li key={faq.q} className="border-t border-foreground/20">
              <h3>
                <button
                  type="button"
                  id={`faq-question-${i}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-reponse-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="group flex w-full items-center justify-between gap-8 py-6 text-left font-serif text-xl font-semibold leading-snug text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:py-8 lg:text-3xl"
                >
                  <span className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2">{faq.q}</span>
                  {/* Le plus devient un moins */}
                  <span aria-hidden className="relative h-4 w-4 shrink-0 lg:h-5 lg:w-5">
                    <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-current" />
                    <span className={`absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-current transition-transform duration-500 ${isOpen ? "scale-y-0" : ""}`} />
                  </span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`faq-reponse-${i}`}
                    role="region"
                    aria-labelledby={`faq-question-${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-[62ch] pb-8 text-base leading-relaxed text-muted-foreground lg:pb-10 lg:text-lg">{faq.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
