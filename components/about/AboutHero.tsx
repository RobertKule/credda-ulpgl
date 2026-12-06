"use client";

import Image from "next/image";
import { m as motion } from "framer-motion";
import { useTranslations } from "next-intl";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Ouverture de la page : la photographie occupe le haut de l'écran et le
 * titre vient chevaucher son bord inférieur, posé sur le fond de page.
 */
export default function AboutHero() {
  const t = useTranslations("AboutPage.hero");

  return (
    <header className="relative pb-12 lg:pb-20">
      <div className="relative h-[52vh] min-h-[340px] lg:h-[68vh] w-full overflow-hidden">
        <Image
          src="/images/about/gouvernement1.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Fondu vers le fond de page, pour accueillir le titre */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>

      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE }}
        className="relative z-10 -mt-[12vw] lg:-mt-[9vw] text-center font-serif font-bold tracking-tight text-primary text-[15vw] lg:text-[11vw] leading-[0.9]"
      >
        {t("display")}
      </motion.h1>
    </header>
  );
}
