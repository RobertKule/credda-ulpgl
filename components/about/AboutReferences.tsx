"use client";

import { m as motion } from "framer-motion";
import { useTranslations } from "next-intl";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Commanditaires et partenaires de recherche.
 *
 * La liste reprend les institutions qui ont réellement commandité ou
 * accompagné les études du centre ; aucun nom n'est ajouté par défaut.
 */
export default function AboutReferences() {
  const t = useTranslations("AboutPage.references");
  const items = t.raw("items") as string[];

  if (!items?.length) return null;

  return (
    <section className="py-24 lg:py-32 bg-card/30 border-b border-border/10">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl mb-14 lg:mb-16">
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE }}
            className="block text-primary font-bold text-xs uppercase tracking-[0.3em] mb-4"
          >
            {t("badge")}
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
            className="text-3xl md:text-5xl font-serif font-bold text-foreground"
          >
            {t("title")}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
            className="mt-5 text-base text-muted-foreground font-light leading-relaxed"
          >
            {t("desc")}
          </motion.p>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-px border-t border-border/40">
          {items.map((name, i) => (
            <motion.li
              key={name}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.05, ease: EASE }}
              className="border-b border-border/40 py-4 text-sm text-foreground/85"
            >
              {name}
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
