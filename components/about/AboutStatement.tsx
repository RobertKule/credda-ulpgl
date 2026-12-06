"use client";

import { m as motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Phrase d'intention du centre, suivie du récit de sa genèse. */
export default function AboutStatement() {
  const t = useTranslations("AboutPage");

  return (
    <section className="pb-24 lg:pb-32">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mx-auto flex max-w-2xl flex-col items-center text-center"
        >
          <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">
            {t("statement.badge")}
          </span>

          <h2
            className="mt-6 font-serif text-2xl md:text-4xl font-bold leading-[1.25] tracking-tight text-foreground"
            dangerouslySetInnerHTML={{
              __html: (t.raw("hero.title") as string)
                .replace("<italic>", '<span class="text-primary italic font-normal">')
                .replace("</italic>", "</span>")
            }}
          />

          <p className="mt-7 text-sm md:text-[15px] font-light leading-relaxed text-muted-foreground">
            {t("story.p1")}
          </p>
          <p className="mt-4 text-sm md:text-[15px] font-light leading-relaxed text-muted-foreground">
            {t("story.p2")}
          </p>

          <a
            href="#expertises"
            className="group mt-9 inline-flex items-center gap-2 rounded-full border border-border/60 px-6 py-3 text-xs font-bold uppercase tracking-[0.15em] text-foreground transition-colors hover:border-primary/50 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {t("statement.button")}
            <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:rotate-45" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
