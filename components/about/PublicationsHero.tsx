"use client";

import { useTranslations } from "next-intl";
import PageHeroCarousel, { type HeroSlide } from "@/components/shared/PageHeroCarousel";

// Deux images fixes de l'institution : le centre, puis la forêt.
const IMAGES = ["/images/hero/bureauCredda.jpg", "/images/hero/foretCredda.jpg"];

export default function PublicationsHero() {
  const t = useTranslations("PublicationsPage");
  return (
    <PageHeroCarousel
      images={IMAGES}
      slides={t.raw("hero.slides") as HeroSlide[]}
      primaryCta={{ label: t("hero.cta"), href: "#bibliotheque" }}
      prevLabel={t("hero.prev")}
      nextLabel={t("hero.next")}
      heightClass="min-h-[520px] h-[70vh] max-h-[720px]"
    />
  );
}
