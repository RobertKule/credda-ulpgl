"use client";

import { useTranslations } from "next-intl";
import PageHeroCarousel, { type HeroSlide } from "@/components/shared/PageHeroCarousel";

// Images fixes de l'institution (une par message du carrousel).
const IMAGES = [
  "/images/hero/seanceCredda.jpg", // séance de travail CREDDA
  "/images/hero/bureauCredda.jpg", // bureau CREDDA
  "/images/foret.jpeg", // forêt
];

export default function CliniqueHero() {
  const r = useTranslations("CliniqueRequest");
  return (
    <PageHeroCarousel
      images={IMAGES}
      slides={r.raw("hero.slides") as HeroSlide[]}
      primaryCta={{ label: r("hero.cta"), href: "#demande" }}
      secondaryCta={{ label: r("hero.ctaSecondary"), href: "#etapes" }}
      prevLabel={r("hero.prev")}
      nextLabel={r("hero.next")}
    />
  );
}
