import React from "react";

import AboutHero from "@/components/about/AboutHero";
import AboutStatement from "@/components/about/AboutStatement";
import AboutMarquee from "@/components/about/AboutMarquee";
import AboutPillars from "@/components/about/AboutPillars";
import AboutMission from "@/components/about/AboutMission";
import AboutJourney from "@/components/about/AboutJourney";
import AboutReach from "@/components/about/AboutReach";
import AboutReferences from "@/components/about/AboutReferences";
import CliniqueCDESection from "@/components/about/CliniqueCDESection";
import AboutTeamPreview, { TeamPreviewMember } from "@/components/about/AboutTeamPreview";
import AboutInsights, { InsightItem } from "@/components/about/AboutInsights";
import FAQSection from "@/components/home/FAQSection";
import StandardGlobalCTA from "@/components/shared/StandardGlobalCTA";
import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import fs from "fs";
import path from "path";

export default async function PremiumAboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t_cta = await getTranslations({ locale, namespace: 'GlobalCTA' });

  // 1. Chiffres réels du centre
  const [articlesCount, clinicalCasesCount, researchersCount, memberRows, articleRows] = await Promise.all([
    db.article.count({ where: { published: true } }),
    db.clinicalCase.count(),
    db.member.count(),
    db.member.findMany({
      orderBy: { order: 'asc' },
      take: 5,
      include: { translations: { where: { language: locale } } }
    }).catch(() => []),
    db.article.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
      take: 3,
      include: {
        translations: { where: { language: locale } },
        category: { include: { translations: { where: { language: locale } } } }
      }
    }).catch(() => [])
  ]);

  // 2. Partenaires : fichiers réellement présents dans le dossier
  let partnersCount = 0;
  try {
    const partenairesDir = path.join(process.cwd(), "public/images/partenaires");
    partnersCount = fs.readdirSync(partenairesDir).filter((file) => !file.startsWith('.')).length;
  } catch (error) {
    console.error("Erreur lors de la lecture des partenaires:", error);
  }

  const realStats = {
    partners: partnersCount,
    articles: articlesCount,
    cases: clinicalCasesCount,
    researchers: researchersCount,
  };

  const members: TeamPreviewMember[] = memberRows.map((m) => ({
    id: m.id,
    name: m.name,
    slug: m.slug,
    image: m.image ? m.image.replace(/\\/g, "/").replace(/^public\//, "/") : null,
    role: m.translations?.[0]?.role ?? "",
  }));

  const insights: InsightItem[] = articleRows.map((a) => ({
    id: a.id,
    title: a.translations?.[0]?.title ?? "",
    excerpt: a.translations?.[0]?.excerpt ?? "",
    category: a.category?.translations?.[0]?.name ?? "",
    image: a.mainImage,
  })).filter((a) => a.title);

  return (
    <main className="bg-background text-foreground selection:bg-primary selection:text-primary-foreground overflow-x-hidden">
      {/* 1. OUVERTURE */}
      <AboutHero />

      {/* 2. INTENTION ET GENÈSE */}
      <AboutStatement />

      {/* 3. DEVISE DU CENTRE */}
      <AboutMarquee />

      {/* 4. GENÈSE, MÉTHODE, RÔLE */}
      <AboutPillars />

      {/* 5. DOMAINES D'EXPERTISE ET THÉMATIQUES */}
      <div id="expertises">
        <AboutMission />
      </div>

      {/* 6. PARCOURS ANNÉE PAR ANNÉE */}
      <AboutJourney />

      {/* 7. PORTÉE ET CHIFFRES RÉELS */}
      <AboutReach statsData={realStats} />

      {/* 8. COMMANDITAIRES ET PARTENAIRES DE RECHERCHE */}
      <AboutReferences />

      {/* 9. CLINIQUE DE DROIT DE L'ENVIRONNEMENT */}
      <CliniqueCDESection />

      {/* 10. ÉQUIPE */}
      <AboutTeamPreview members={members} />

      {/* 11. PUBLICATIONS RÉCENTES */}
      <AboutInsights items={insights} />

      {/* 12. QUESTIONS FRÉQUENTES — le composant porte son propre en-tête */}
      <div className="border-t border-border/30">
        <FAQSection />
      </div>

      {/* 13. APPEL FINAL */}
      <StandardGlobalCTA 
        title={t_cta.rich("title", {
          span: (chunks) => <span className="text-primary italic font-light">{chunks}</span>
        })}
        subtitle={t_cta("collaboration")}
        buttonText={t_cta("partner")}
        href="/contact"
        bgImage="/images/arbres/arbresl.jpg"
      />
    </main>
  );
}
