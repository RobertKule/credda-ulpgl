"use client";

import { ArrowDown } from "lucide-react";
import { useTranslations } from "next-intl";

/** Connecteur entre deux sections : un trait en pointillés et une flèche qui mène à la suivante. */
export default function SectionArrow({ href }: { href: string }) {
  const t = useTranslations("AboutPage");
  return (
    <div className="flex flex-col items-center" aria-hidden={false}>
      <span className="h-10 w-px border-l border-dashed border-primary/40" aria-hidden />
      <a
        href={href}
        aria-label={t("next")}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/30 bg-card text-primary shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <ArrowDown size={18} />
      </a>
    </div>
  );
}
