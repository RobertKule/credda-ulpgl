// components/home/FeaturedResearch.tsx
"use client";

import React from "react";
import { Link } from "@/navigation";
import { ArrowRight, BookOpen } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import GSAPReveal from "@/components/shared/GSAPReveal";
import PublicationCard from "@/components/ui/PublicationCard";
import type { EditorialItem } from "@/types/editorial";
import type { ResearchArticle } from "@/components/home/ResearchSection";

interface FeaturedResearchProps {
  research: ResearchArticle[];
}

export default function FeaturedResearch({ research }: FeaturedResearchProps) {
  const t = useTranslations('HomePage');

  const locale = useLocale();

  // Mêmes données, présentées par la carte commune du site.
  const docs: EditorialItem[] = (research ?? []).slice(0, 3).map((item) => ({
    id: String(item.id),
    title: item.translations?.[0]?.title ?? "",
    slug: item.slug ?? "",
    excerpt: item.translations?.[0]?.excerpt ?? undefined,
    coverImage: item.mainImage ?? undefined,
    featured: true,
    published: true,
    category: item.category?.translations?.[0]?.name,
    createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
    type: "article",
  }));

  return (
    <div className="w-full relative transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-16">
        {/* HEADER SECTION */}
        <div className="flex flex-col items-center text-center mx-auto mb-20 lg:mb-24 space-y-6">
          <GSAPReveal direction="up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20">
              <BookOpen size={14} className="text-primary" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">
                {t('research.badge') || "OUR RESEARCH"}
              </span>
            </div>
          </GSAPReveal>

          <GSAPReveal direction="up" delay={0.2}>
            <h2 className="text-4xl md:text-6xl lg:text-7xl font-serif font-black tracking-tighter leading-[1.1] text-foreground">
              {t.rich('research.title_insight', {
                  span: (chunks) => <span className="text-primary italic font-light">{chunks}</span>
              }) || (
                  <>
                      Explorez notre <span className="text-primary italic font-light">Recherche</span>
                  </>
              )}
            </h2>
          </GSAPReveal>

          <GSAPReveal direction="up" delay={0.3}>
            <p className="text-muted-foreground text-lg md:text-xl font-light max-w-2xl leading-relaxed">
              {t('research.description') || "Explore our latest scientific contributions and legal investigations across the African continent."}
            </p>
          </GSAPReveal>
        </div>

        {/* Cartes : le même composant que sur la page Publications */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {docs.map((doc, idx) => (
            <PublicationCard key={doc.id} doc={doc} locale={locale} delay={idx * 0.1} />
          ))}
        </div>

        {/* BOTTOM CTA */}
        <GSAPReveal direction="up" delay={0.5}>
          <div className="mt-20 flex justify-center">
              <Link 
                  href="/publications" 
                  className="group flex items-center gap-6 px-12 py-5 bg-foreground text-background rounded-full transition-all duration-500 hover:scale-105 shadow-xl"
              >
                  <span className="text-[10px] font-bold uppercase tracking-widest leading-none">
                      {t('research.cta_view_all') || "Explore all research"}
                  </span>
                  <ArrowRight size={18} className="transition-transform duration-500 group-hover:translate-x-2" />
              </Link>
          </div>
        </GSAPReveal>
      </div>
    </div>
  );
}
