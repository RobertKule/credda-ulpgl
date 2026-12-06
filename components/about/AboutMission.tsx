"use client";

import { m as motion } from "framer-motion";
import { ClipboardList, BarChart3, FolderKanban, Network, GraduationCap } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import React from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

interface ExpertiseItem {
  id: string;
  title: string;
  desc: string;
  tools?: string[];
}

/* Une photographie du centre par domaine d'intervention. */
const IMAGES: Record<string, string> = {
  data: "/images/hero/onSiteCredda.jpeg",
  analysis: "/images/hero/bureauCredda.jpg",
  projects: "/images/hero/seanceCredda.jpg",
  network: "/images/about/gouvernement.jpg",
  youth: "/images/hero/profKenedyWithEtudiant2.jpeg",
};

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
                className="group flex flex-col overflow-hidden rounded-2xl border border-border/40 bg-card/40 transition-colors duration-500 hover:border-primary/30"
              >
                {/* Photographie du centre, avec le pictogramme en incrustation */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted/40">
                  <Image
                    src={IMAGES[item.id] ?? "/images/hero/bureauCredda.jpg"}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                  <span className="absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-xl bg-background/85 backdrop-blur-md text-primary shadow-lg">
                    <Icon className="h-5 w-5" />
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-7">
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
                </div>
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
            <ul className="flex flex-wrap gap-2.5">
              {themes.map((theme) => (
                <li key={theme}>
                  {/* Etiquette d'aspect bouton, volontairement inerte :
                      aucune page ne correspond a une thematique isolee. */}
                  <span className="inline-flex items-center rounded-full border border-border/60 bg-card px-4 py-2 text-[12px] font-medium text-foreground/80 shadow-sm transition-colors hover:border-primary/40 hover:text-primary cursor-default">
                    {theme}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </div>
    </section>
  );
}
