// components/home/TeamSection.tsx
"use client";

import React from "react";
import Image from "next/image";
import { Link } from "@/navigation";
import { useTranslations } from "next-intl";
import GSAPReveal from "@/components/shared/GSAPReveal";

export interface TeamMember {
  name: string;
  image?: string | null;
  slug?: string | null;
  translations?: {
    role?: string | null;
  }[];
}

/**
 * Présentation sobre de l'équipe : un en-tête, puis une rangée de portraits
 * légendés. Tout l'effet tient dans le cadrage des photographies et dans
 * l'alignement, sans carte superposée ni décor.
 */
export default function TeamSection({ team }: { team: TeamMember[] }) {
  const t = useTranslations("HomePage");

  if (!team || team.length === 0) return null;
  const displayTeam = team.slice(0, 4);

  return (
    <div className="w-full mx-auto bg-background transition-colors duration-500">
      {/* En-tête */}
      <GSAPReveal direction="up">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8 mb-14 lg:mb-16">
          <div className="max-w-2xl">
            <h2 className="flex flex-wrap items-baseline gap-x-4 text-3xl md:text-4xl font-serif font-bold tracking-tight text-foreground">
              <span className="text-[10px] font-sans font-black uppercase tracking-[0.3em] text-muted-foreground/40">
                {t("team.badge")}
              </span>
              <span>
                {t("team.title_main")}{" "}
                <span className="text-primary italic font-normal">{t("team.title_sub")}</span>
              </span>
            </h2>

            <p className="mt-5 text-sm md:text-base text-muted-foreground font-light leading-relaxed max-w-xl">
              {t("team.description")}
            </p>
          </div>

          <Link
            href="/team"
            className="shrink-0 inline-flex items-center justify-center px-6 py-3 rounded-lg border border-border/60 bg-card text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {t("team.read_more")}
          </Link>
        </div>
      </GSAPReveal>

      {/* Portraits */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        {displayTeam.map((member: TeamMember, idx: number) => (
          <GSAPReveal key={member.slug ?? idx} direction="up" delay={idx * 0.08}>
            <Link
              href={`/team/${member.slug}`}
              className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background rounded-lg"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-muted/50">
                <Image
                  src={member.image || "/images/director3.webp"}
                  alt={member.name}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-top transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
              </div>

              <p className="mt-4 text-base font-medium text-foreground transition-colors group-hover:text-primary">
                {member.name}
              </p>
              <p className="mt-1 text-[13px] text-muted-foreground/70 tracking-wide">
                {member.translations?.[0]?.role}
              </p>
            </Link>
          </GSAPReveal>
        ))}
      </div>
    </div>
  );
}
