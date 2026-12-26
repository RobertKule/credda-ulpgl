"use client";

import { useRef } from "react";
import Image from "next/image";
import { m as motion, useScroll, useTransform } from "framer-motion";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import NomVoyageur from "@/components/home/NomVoyageur";
import ContactSwitch from "@/components/home/ContactSwitch";
import { RiseTitle, TEXT_LINK } from "@/components/home/motion";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

/** Appel final : la communauté du CREDDA en plein écran, et une seule action. */
export default function CtaSection() {
  const t = useTranslations("HomePage.cta");
  const reduce = usePrefersReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-9%", "9%"]);

  return (
    <section ref={ref} className="relative flex min-h-svh flex-col justify-end overflow-hidden bg-[#07150C] text-white">
      <motion.div style={reduce ? undefined : { y }} className="absolute inset-x-0 -inset-y-[10%]">
        <Image src="/images/hero/profKenedyWithEtudiant2.jpeg" alt="" fill sizes="(orientation: portrait) 150vw, 100vw" className="object-cover object-[50%_30%]" />
      </motion.div>
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,42,24,1)_0%,rgba(8,30,17,0.86)_30%,rgba(6,20,12,0.4)_62%,rgba(6,20,12,0.1)_100%)] dark:bg-[linear-gradient(to_top,rgba(5,10,7,1)_0%,rgba(5,12,8,0.86)_30%,rgba(5,12,8,0.4)_62%,rgba(5,12,8,0.15)_100%)]"
      />
      <div aria-hidden className="absolute inset-0 isolate">
        <NomVoyageur className="text-white/15 dark:text-[#4ADE80]/15" />
      </div>
      <div className="relative flex flex-col gap-10 px-6 pb-16 pt-[45svh] lg:flex-row lg:items-end lg:justify-between lg:px-12 lg:pb-24">
        <RiseTitle text={t.markup("title", { span: (c) => c })} className="max-w-[11ch] text-5xl sm:text-6xl lg:text-[8.2vw]" />
        <div className="w-full max-w-md shrink-0 lg:pb-3">
          <ContactSwitch label={t("switch.label")} onLabel={t("switch.on")} hint={t("switch.hint")} href="/contact" />
          <Link href="/about" className={`${TEXT_LINK} mt-6`}>
            {t("about")}
          </Link>
        </div>
      </div>
    </section>
  );
}
