"use client";

import React, { useId, useState } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Accordéon des questions fréquentes.
 *
 * Un seul panneau ouvert à la fois, le premier à l'arrivée. Chaque en-tête est
 * un bouton natif porteur de aria-expanded et aria-controls, navigable au
 * clavier ; l'animation de hauteur reste purement décorative.
 */
export default function ContactFaq({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  if (items.length === 0) return null;

  return (
    <div className="divide-y divide-border/40 rounded-2xl border border-border/40 bg-foreground/[0.02] dark:bg-white/[0.03] overflow-hidden">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `${baseId}-panel-${index}`;
        const buttonId = `${baseId}-button-${index}`;

        return (
          <div key={item.question} className="transition-colors duration-300 hover:bg-foreground/[0.02] dark:hover:bg-white/[0.02]">
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="w-full flex items-center justify-between gap-6 text-left px-6 sm:px-8 py-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
              >
                <span className="text-base sm:text-lg font-medium text-foreground leading-snug">
                  {item.question}
                </span>
                <span
                  className={`shrink-0 w-9 h-9 rounded-full border border-border/50 flex items-center justify-center transition-all duration-300 ${
                    isOpen
                      ? "bg-primary text-primary-foreground border-primary rotate-45"
                      : "text-muted-foreground"
                  }`}
                  aria-hidden
                >
                  <Plus size={16} />
                </span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="panel"
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="px-6 sm:px-8 pb-7 -mt-1 max-w-3xl text-sm sm:text-[15px] text-muted-foreground font-light leading-relaxed">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
