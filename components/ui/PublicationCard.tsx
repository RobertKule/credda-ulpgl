"use client";

import React from "react";
import { m as motion } from "framer-motion";
import { Calendar, ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import SafeImage from "@/components/ui/SafeImage";
import { Badge } from "@/components/ui/badge";
import { EditorialItem } from "@/types/editorial";
import { useTranslations } from "next-intl";
import { getReadingTime } from "@/lib/reading-time";

interface PublicationCardProps {
  doc: EditorialItem;
  locale: string;
  delay?: number;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export default function PublicationCard({ doc, locale, delay = 0 }: PublicationCardProps) {
  const t = useTranslations("ResearchPage.article");
  const tRead = useTranslations("ResearchDetailPage");
  const readingTime = doc.content ? getReadingTime(doc.content) : null;

  const dateStr = doc.createdAt
    ? new Date(doc.createdAt).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })
    : "";

  const category = doc.category || (doc.type === "publication" ? "Publication" : "Recherche");
  const fallbackImage = doc.type === "publication" ? "/images/library.webp" : "/images/director3.webp";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.8, delay, ease: EASE }}
      className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-border/50 bg-card p-3 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5 dark:hover:shadow-black/30"
    >
      {/* Bordure dynamique conservée */}
      <span className="pointer-events-none absolute top-0 left-1/2 z-20 h-0.5 w-0 bg-primary transition-all duration-500 ease-out group-hover:left-0 group-hover:w-full" />
      <span className="pointer-events-none absolute bottom-0 left-1/2 z-20 h-0.5 w-0 bg-primary transition-all duration-500 ease-out group-hover:left-0 group-hover:w-full" />
      <span className="pointer-events-none absolute left-0 top-1/2 z-20 h-0 w-0.5 bg-primary transition-all duration-500 ease-out group-hover:top-0 group-hover:h-full" />
      <span className="pointer-events-none absolute right-0 top-1/2 z-20 h-0 w-0.5 bg-primary transition-all duration-500 ease-out group-hover:top-0 group-hover:h-full" />

      <Link href={`/publications/${doc.id}`} className="flex h-full flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset rounded-lg">
        {/* Visuel */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-muted/40">
          <SafeImage
            src={doc.coverImage}
            fallbackSrc={fallbackImage}
            alt={doc.title || t("noTitle")}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
          />

          {category && (
            <Badge
              variant="emerald"
              className="absolute left-3 top-3 border border-white/20 bg-black/45 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-white backdrop-blur-md"
            >
              {category}
            </Badge>
          )}
        </div>

        {/* Texte */}
        <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
          <h3 className="text-base lg:text-lg font-serif font-bold leading-snug text-foreground transition-colors duration-300 group-hover:text-primary line-clamp-2">
            {doc.title || t("noTitle")}
          </h3>

          <p className="mt-3 text-[13px] font-light leading-relaxed text-muted-foreground line-clamp-3">
            {doc.excerpt || doc.content?.substring(0, 140) || t("noExcerpt")}
          </p>

          {/* Pied de carte */}
          <div className="mt-auto flex items-center justify-between gap-3 pt-6">
            <span className="inline-flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground/70">
              <span className="inline-flex items-center gap-2">
                <Calendar size={13} className="text-primary/60 shrink-0" aria-hidden />
                {dateStr}
              </span>
              {readingTime && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={13} className="text-primary/60 shrink-0" aria-hidden />
                  {tRead("readingTime", { time: readingTime })}
                </span>
              )}
            </span>

            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary">
              {t("readMoreShort")}
              <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
