"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";

import HeroSkeleton from "@/components/home/HeroSkeleton";
import NomVoyageur from "@/components/home/NomVoyageur";
const PartnerSection = dynamic(() => import("@/components/home/PartnerSection"));
const CreddaIdentityScene = dynamic(() => import("@/components/home/CreddaIdentityScene"));
const StatsSection = dynamic(() => import("@/components/home/StatsSection"));
const PiliersSection = dynamic(() => import("@/components/home/PiliersSection"));
const FilmSection = dynamic(() => import("@/components/home/FilmSection"));
const FeaturedResearch = dynamic(() => import("@/components/home/FeaturedResearch"));
const GalleryGrid = dynamic(() => import("@/components/home/GalleryGrid"));
const HomeJourney = dynamic(() => import("@/components/home/HomeJourney"));
const TeamSection = dynamic(() => import("@/components/home/TeamSection"));
const TestimonialSection = dynamic(() => import("@/components/home/TestimonialSection"));
const FAQSection = dynamic(() => import("@/components/home/FAQSection"));
const CtaSection = dynamic(() => import("@/components/home/CtaSection"));

const Hero = dynamic(() => import("@/components/home/Hero"), {
  loading: () => <HeroSkeleton />,
});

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
      <div className="relative z-10 w-full overflow-x-clip">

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
              { id: "years" as const, label: t("stats.years"), value: new Date().getFullYear() - 2008 },
              { id: "pubs" as const, label: t("stats.pubs"), value: dbStats?.totalResources ?? 0 },
              { id: "partners" as const, label: t("stats.partners"), value: (partners ?? []).length },
              // Tant qu'il y a moins de dix demandes, le chiffre n'est pas parlant.
              { id: "cases" as const, label: t("stats.cases"), value: (dbStats?.clinicalCases ?? 0) >= 10 ? dbStats.clinicalCases : 0 },
            ]}
          />
        </div>

        {/* 3. LES SERVICES, racontés au fil du défilement, puis le film */}
        <div className="relative z-20">
          <PiliersSection />
          <FilmSection />
        </div>

        {/* 4. PUBLICATIONS */}
        <section id="publications" className="relative z-20 bg-background py-24 lg:py-36">
          <FeaturedResearch research={featuredResearch} />
        </section>

        {/* 5. GALERIE */}
        <div className="relative z-20 bg-background">
          <GalleryGrid images={galleryImages.slice(0, 8)} totalCount={totalGalleryImages} />
        </div>

        {/* 6. PARCOURS, 7. ÉQUIPE, 8. TÉMOIGNAGES */}
        <div className="relative z-20">
          <HomeJourney />
          <TeamSection team={team} />
          <TestimonialSection testimonials={testimonials} />
        </div>

        {/* 9. FAQ */}
        <section id="faq" className="relative isolate z-20 bg-background px-6 py-24 lg:px-12 lg:py-36">
          <NomVoyageur className="text-[#166534]/10 dark:text-[#22804A]/30" />
          <FAQSection />
        </section>

        {/* 10. CTA FINAL */}
        <CtaSection />

      </div>

      {/* L'animation du bandeau partenaires est definie dans PartnerSection,
          ou le decalage correspond a la liste reellement triplee. */}
    </div>
  );
}