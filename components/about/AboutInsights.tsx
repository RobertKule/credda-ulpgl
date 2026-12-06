"use client";

import Image from "next/image";
import { m as motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/navigation";
import { useTranslations } from "next-intl";

const EASE = [0.16, 1, 0.3, 1] as const;
const FALLBACK_IMAGE = "/images/hero/bureauCredda.jpg";

export interface InsightItem {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  image: string | null;
}

/** Deux publications récentes, en grandes cartes. */
export default function AboutInsights({ items }: { items: InsightItem[] }) {
  const t = useTranslations("AboutPage.insights");

  if (!items.length) return null;

  return (
    <section className="py-24 lg:py-32 border-t border-border/30">
      <div className="container mx-auto px-6 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mb-12 lg:mb-16 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-xl">
            <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">
              {t("badge")}
            </span>
            <h2 className="mt-4 font-serif text-3xl md:text-5xl font-bold leading-[1.1] tracking-tight text-foreground">
              {t("title")}
            </h2>
          </div>

          <Link
            href="/publications"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-border/60 px-5 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {t("button")}
            <ArrowUpRight size={14} />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
          {items.map((item, i) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.08, ease: EASE }}
              className="group"
            >
              <Link
                href={`/publications/${item.id}`}
                className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background rounded-2xl"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted/40">
                  <Image
                    src={item.image || FALLBACK_IMAGE}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </div>

                {item.category && (
                  <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.15em] text-muted-foreground/70">
                    {item.category}
                  </p>
                )}
                <h3 className="mt-2 font-serif text-lg lg:text-xl font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                  {item.title}
                </h3>
                {item.excerpt && (
                  <p className="mt-3 text-sm font-light leading-relaxed text-muted-foreground line-clamp-3">
                    {item.excerpt}
                  </p>
                )}

                <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-border/60 px-4 py-2 text-[11px] font-semibold text-foreground transition-colors group-hover:border-primary/50 group-hover:text-primary">
                  {t("readMore")}
                  <ArrowUpRight size={13} />
                </span>
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
