"use client";

import { useTranslations } from "next-intl";
import PageHeroCarousel, { type HeroSlide } from "@/components/shared/PageHeroCarousel";

// Deux images fixes : le séminaire du centre, puis la jeunesse qu'il encadre.
const IMAGES = ["/images/about/gouvernement1.jpg", "/images/hero/profKenedyWithEtudiant3.jpeg"];

/** Ouverture de la page « À propos » : bannière en carrousel, message qui change à chaque image. */
export default function AboutHero() {
  const t = useTranslations("AboutPage.hero");
  return (
    <PageHeroCarousel
      images={IMAGES}
      slides={t.raw("slides") as HeroSlide[]}
      primaryCta={{ label: t("cta"), href: "#centre" }}
      secondaryCta={{ label: t("ctaSecondary"), href: "#expertises" }}
      prevLabel={t("prev")}
      nextLabel={t("next")}
      heightClass="min-h-[600px] h-[84vh] max-h-[840px]"
      wave
    />
  );
}
