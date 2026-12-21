"use client";

import { useTranslations } from "next-intl";
import PageHeroCarousel, { type HeroSlide } from "@/components/shared/PageHeroCarousel";

// Deux images fixes de l'institution : l'équipe réunie, puis l'équipe sur le terrain.
const IMAGES = ["/images/hero/profKenedyWithEtudiant2.jpeg", "/images/hero/onSiteCredda.jpeg"];

export default function ContactHero() {
  const t = useTranslations("ContactPage");
  return (
    <PageHeroCarousel
      images={IMAGES}
      slides={t.raw("hero.slides") as HeroSlide[]}
      primaryCta={{ label: t("hero.cta"), href: "#demande" }}
      secondaryCta={{ label: t("hero.ctaSecondary"), href: "#carte" }}
      prevLabel={t("hero.prev")}
      nextLabel={t("hero.next")}
      heightClass="min-h-[560px] h-[78vh] max-h-[780px]"
    />
  );
}
