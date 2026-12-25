"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";

import HeroSkeleton from "@/components/home/HeroSkeleton";
const PartnerSection = dynamic(() => import("@/components/home/PartnerSection"));
const CreddaIdentityScene = dynamic(() => import("@/components/home/CreddaIdentityScene"));
const StatsSection = dynamic(() => import("@/components/home/StatsSection"));
const PiliersSection = dynamic(() => import("@/components/home/PiliersSection"));
const FilmSection = dynamic(() => import("@/components/home/FilmSection"));
const FeaturedResearch = dynamic(() => import("@/components/home/FeaturedResearch"));
const GalleryGrid = dynamic(() => import("@/components/home/GalleryGrid"));
const AboutJourney = dynamic(() => import("@/components/about/AboutJourney"));
const ConfianceZone = dynamic(() => import("@/components/home/ConfianceZone"));
const FAQSection = dynamic(() => import("@/components/home/FAQSection"));
const CtaSection = dynamic(() => import("@/components/home/CtaSection"));

const Hero = dynamic(() => import("@/components/home/Hero"), {
  loading: () => <HeroSkeleton />,
});

const SECTION_PAD = "w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-16";

export default function HomeClient({
  locale,
  featuredResearch = [],
  team = [],
  partners = [],
  testimonials = [],
  galleryImages = [],
  totalGalleryImages = 0,
  dbStats = { totalResources: 0, clinicalCases: 0 },
}: {
  locale?: string;
  featuredResearch?: import("@/components/home/ResearchSection").ResearchArticle[];
  team?: import("@/components/home/TeamSection").TeamMember[];
  partners?: string[];
  testimonials?: { name: string; role: string; image: string; text: string; location?: string }[];
  galleryImages?: import("@/components/home/GalleryGrid").GalleryImage[];
  totalGalleryImages?: number;
  dbStats?: { totalResources: number; clinicalCases: number };
}) {
  const t = useTranslations("HomePage");

  // Dernière publication, proposée dans le panneau du hero.
  const first = featuredResearch[0] as
    | { id?: string | number; mainImage?: string | null; createdAt?: string | Date; translations?: { title?: string }[] }
    | undefined;
  const latest =
    first?.id != null && first.translations?.[0]?.title
      ? {
          href: `/publications/${first.id}`,
          title: first.translations[0].title as string,
          image: first.mainImage ?? null,
          date: first.createdAt
            ? new Date(first.createdAt).toLocaleDateString(locale || "fr", {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })
            : undefined,
        }
      : null;

  return (
    <div className="relative min-h-screen text-foreground transition-colors duration-500 selection:bg-primary selection:text-primary-foreground">
      <main className="relative z-10 w-full overflow-x-clip">

        {/* 1. HERO + PARTENAIRES (Accroche + Confiance) */}
        <section className="relative z-20">
          <Hero latest={latest} />
          <div id="apres-hero" className="w-full scroll-mt-20">
            <PartnerSection partners={partners} />
          </div>
        </section>

        {/* 1 bis. QUI SOMMES-NOUS : la carte du hero voyage jusqu'ici et explique, en deux lignes, ce qu'est le CREDDA */}
        <CreddaIdentityScene />

        {/* 2. CHIFFRES CLÉS / IMPACT */}
        <div className="relative z-30">
          {/* Chiffres reels uniquement. Les anciens replis (150+, 15, 120+)
              s'affichaient des que la base renvoyait zero : StatsSection ecarte
              desormais toute valeur nulle et ne se rend pas si rien ne reste. */}
          <StatsSection
            data={[
              { id: "years" as const, label: t("stats.years"), value: new Date().getFullYear() - 2008, suffix: "" },
              { id: "pubs" as const, label: t("stats.pubs"), value: dbStats?.totalResources ?? 0, suffix: "+" },
              { id: "partners" as const, label: t("stats.partners"), value: (partners ?? []).length, suffix: "" },
              { id: "cases" as const, label: t("stats.cases"), value: dbStats?.clinicalCases ?? 0, suffix: "+" },
            ]}
          />
        </div>

        {/* 3. LES SERVICES, racontés au fil du défilement, puis le film */}
        <div className="relative z-20">
          <PiliersSection />
          <FilmSection />
        </div>

        {/* 4. PUBLICATIONS & TRAVAUX DE RECHERCHE */}
        <section
          id="publications"
          className="relative z-20 w-full py-20 lg:py-28 bg-background/80 dark:bg-background/70 backdrop-blur-sm border-y border-border dark:border-border/15"
        >
          <FeaturedResearch research={featuredResearch} />
        </section>

        {/* 5. GALERIE D'IMAGES DU TERRAIN */}
        <div className="relative z-20 bg-muted/40 dark:bg-muted/20 backdrop-blur-sm border-b border-border dark:border-border/15">
          <GalleryGrid images={galleryImages.slice(0, 5)} totalCount={totalGalleryImages} />
        </div>

        {/* 6. PARCOURS : même frise animée que sur la page À propos */}
        <section id="history" className="relative z-20 border-b border-primary/30 bg-primary/[0.04] backdrop-blur-sm dark:border-primary/15 dark:bg-primary/[0.08]">
          <AboutJourney next={null} />
        </section>

        {/* 7. ÉQUIPE, puis 8. TÉMOIGNAGES : une zone commune, traversée par le mot CREDDA */}
        <div className="relative z-20 border-b border-border dark:border-border/15">
          <ConfianceZone team={team} testimonials={testimonials} />
        </div>

        {/* 9. FAQ SECTION */}
        <section
          id="faq"
          className="relative z-20 py-20 lg:py-32 bg-background/90 dark:bg-background/80 backdrop-blur-sm border-b border-border dark:border-border/15"
        >
          <div className={SECTION_PAD}>
            <FAQSection />
          </div>
        </section>

        {/* 10. CTA FINAL */}
        <CtaSection />

      </main>

      {/* L'animation du bandeau partenaires est definie dans PartnerSection,
          ou le decalage correspond a la liste reellement triplee. */}
    </div>
  );
}