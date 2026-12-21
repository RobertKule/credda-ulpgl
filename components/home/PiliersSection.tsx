"use client";

import Image from "next/image";
import { m as motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { FolderKanban, BarChart3, GraduationCap, Network } from "lucide-react";
import OrbitDiagram from "@/components/shared/OrbitDiagram";

const EASE = [0.22, 1, 0.36, 1] as const;
const ICONS = [FolderKanban, BarChart3, GraduationCap, Network];

/**
 * Les quatre services du CREDDA, présentés sur le diagramme rotatif.
 * La photographie reste en fond mais elle est floutée et assombrie : les
 * textes blancs posés dessus restent lisibles. Au centre du cercle, le
 * texte « 4 piliers » remplace les logos.
 */
export default function PiliersSection() {
  const t = useTranslations("HomePage.piliers");
  const items = t.raw("items") as { title: string; desc: string }[];

  return (
    <section id="services" className="relative overflow-hidden border-y border-border py-24 dark:border-border/15 lg:py-36">
      {/* Photographie floutée, puis voile sombre. Elle dépasse en bas : la bande de
          légende incrustée dans la photo reste hors de la section. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -bottom-24" aria-hidden>
        <Image
          src="/images/arbres/arbresl.jpg"
          alt=""
          fill
          sizes="100vw"
          quality={60}
          className="scale-110 object-cover blur-[7px]"
        />
        <div className="absolute inset-0 bg-[#08150E]/65 dark:bg-[#040D06]/78" />
      </div>

      <div className="container relative z-10 mx-auto max-w-6xl px-6">
        {/* En-tête centré */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mx-auto mb-14 flex max-w-3xl flex-col items-center text-center"
        >
          <span className="rounded-full bg-primary px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.18em] text-white shadow-lg shadow-black/40">
            {t("badge")}
          </span>
          <h2 className="mt-6 font-serif text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl">{t("title")}</h2>
          <p className="mt-5 max-w-2xl text-base font-light leading-relaxed text-white/75 md:text-lg">{t("subtitle")}</p>
        </motion.div>

        <OrbitDiagram
          onImage
          items={items}
          icons={ICONS}
          idleTitle={t("idleTitle")}
          idleHint={t("hint")}
          headingLevel="h3"
          hub={
            <>
              <span className="font-serif text-5xl font-black leading-none sm:text-6xl">{t("hubNumber")}</span>
              <span className="mt-1 max-w-[80%] text-[10px] font-bold uppercase leading-tight tracking-[0.18em] text-white/85 sm:text-[11px]">
                {t("hubLabel")}
              </span>
            </>
          }
        />
      </div>
    </section>
  );
}
