"use client";

import { m as motion } from "framer-motion";
import { ClipboardList, BarChart3, FolderKanban, Network, GraduationCap } from "lucide-react";
import { useTranslations } from "next-intl";
import React from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

interface ExpertiseItem {
  id: string;
  title: string;
  desc: string;
  tools?: string[];
}

/* Un pictogramme par domaine d'intervention réel du centre. */
const ICONS: Record<string, React.ElementType> = {
  data: ClipboardList,
  analysis: BarChart3,
  projects: FolderKanban,
  network: Network,
  youth: GraduationCap,
};

export default function AboutMission() {
  const t = useTranslations("AboutPage.mission");
  const items = t.raw("items") as ExpertiseItem[];
  const themes = t.raw("themes") as string[];

  return (
    <section className="py-24 lg:py-32 bg-background border-y border-border/10 overflow-hidden relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        {/* En-tête */}
        <div className="max-w-3xl mx-auto flex flex-col items-center text-center mb-16 lg:mb-20">
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE }}
            className="text-primary font-bold text-xs uppercase tracking-[0.3em] mb-4 block"
          >
            {t("badge")}
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
            className="text-3xl md:text-5xl font-serif font-bold text-foreground mb-6"
          >
            {t("title")}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
            className="text-lg text-muted-foreground font-light leading-relaxed"
          >
            {t("desc")}
          </motion.p>
        </div>

        {/* Domaines d'intervention */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {items.map((item, i) => {
            const Icon = ICONS[item.id] ?? ClipboardList;
            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: i * 0.08, ease: EASE }}
                className="group flex flex-col rounded-2xl border border-border/40 bg-card/40 p-8 transition-colors duration-500 hover:border-primary/30"
              >
                <span className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-500 group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-5 w-5" />
                </span>

                <h3 className="text-lg lg:text-xl font-serif font-bold leading-snug text-foreground">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm font-light leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>

                {/* Outils réellement utilisés par l'équipe */}
                {item.tools && item.tools.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {item.tools.map((tool) => (
                      <li
                        key={tool}
                        className="rounded-full border border-border/50 px-2.5 py-1 text-[10px] font-medium text-muted-foreground/80"
                      >
                        {tool}
                      </li>
                    ))}
                  </ul>
                )}
              </motion.article>
            );
          })}
        </div>

        {/* Thématiques abordées */}
        {themes?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: EASE }}
            className="mt-16 lg:mt-20 border-t border-border/40 pt-12"
          >
            <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary mb-6">
              {t("themes_title")}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {themes.map((theme) => (
                <li
                  key={theme}
                  className="rounded-full bg-muted/50 px-4 py-2 text-[13px] text-foreground/80"
                >
                  {theme}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </div>
    </section>
  );
}
