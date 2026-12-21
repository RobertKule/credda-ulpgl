"use client";

import { useTranslations } from "next-intl";
import PageHeroCarousel, { type HeroSlide } from "@/components/shared/PageHeroCarousel";

const IMAGES = ["/images/hero/profKenedyWithEtudiant2.jpeg", "/images/hero/seanceCredda.jpg", "/images/hero/bureauCredda.jpg"];

export default function TeamHero() {
  const t = useTranslations("TeamPage");
  return (
    <PageHeroCarousel
      images={IMAGES}
      slides={t.raw("hero.slides") as HeroSlide[]}
      primaryCta={{ label: t("hero.cta"), href: "#annuaire" }}
      prevLabel={t("hero.prev")}
      nextLabel={t("hero.next")}
      heightClass="min-h-[560px] h-[76vh] max-h-[780px]"
      wave
    />
  );
}
