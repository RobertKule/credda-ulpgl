"use client";

import { ClipboardList, BarChart3, FolderKanban, Network, GraduationCap, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import OrbitDiagram, { type OrbitItem } from "@/components/shared/OrbitDiagram";
import WaveDivider from "@/components/shared/WaveDivider";
import AboutQuestion from "@/components/about/AboutQuestion";

/* Un pictogramme par domaine d'intervention, dans l'ordre des traductions. */
const ICONS: LucideIcon[] = [ClipboardList, BarChart3, FolderKanban, Network, GraduationCap];

/** Les cinq domaines d'intervention en diagramme orbital, puis les thématiques abordées. */
export default function AboutMission() {
  const t = useTranslations("AboutPage.mission");
  const q = useTranslations("AboutPage.q");
  const items = t.raw("items") as OrbitItem[];
  const themes = t.raw("themes") as string[];

  return (
    <section className="relative bg-gradient-to-b from-primary/[0.06] via-muted/40 to-primary/[0.06] px-6 py-32 shadow-[inset_0_28px_36px_-28px_rgba(0,0,0,0.12),inset_0_-28px_36px_-28px_rgba(0,0,0,0.12)] lg:py-44">
      <WaveDivider position="top" />
      <WaveDivider position="bottom" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(var(--color-primary,#166534)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]"
        aria-hidden
      />

      <div className="container relative mx-auto max-w-6xl">
        <AboutQuestion n={2} question={q("what.question")} answer={q("what.answer")} />

        <OrbitDiagram
          items={items}
          icons={ICONS}
          idleTitle={t("idleTitle")}
          idleHint={t("hint")}
          headingLevel="h3"
        />

        {/* Thématiques */}
        <div className="mx-auto mt-16 max-w-4xl text-center lg:mt-20">
          <p className="mb-5 text-[10px] font-black uppercase tracking-[0.25em] text-muted-foreground/70">
            {t("themes_title")}
          </p>
          <ul className="flex flex-wrap justify-center gap-2">
            {themes.map((theme) => (
              <li
                key={theme}
                className="rounded-full border border-border/60 bg-card/80 px-4 py-1.5 text-xs font-medium text-foreground/80"
              >
                {theme}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
