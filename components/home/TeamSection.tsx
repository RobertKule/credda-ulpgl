"use client";

import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import SafeImage from "@/components/ui/SafeImage";
import { stripMarkdown } from "@/lib/markdown-text";
import { ClipReveal, RiseTitle, TEXT_LINK } from "@/components/home/motion";

export interface TeamMember {
  name: string;
  image?: string | null;
  slug?: string | null;
  translations?: {
    role?: string | null;
  }[];
}

function Portrait({ member, lead = false, delay = 0 }: { member: TeamMember; lead?: boolean; delay?: number }) {
  return (
    <Link href={`/team/${member.slug}`} className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background">
      <ClipReveal delay={delay} className={`relative bg-muted ${lead ? "aspect-[4/5]" : "aspect-[3/4]"}`}>
        <SafeImage
          src={member.image}
          fallbackSrc="/images/director3.webp"
          alt={member.name}
          fill
          sizes={lead ? "(max-width: 1024px) 100vw, 42vw" : "(max-width: 1024px) 45vw, 18vw"}
          className="object-cover object-top transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
      </ClipReveal>
      <p className={`mt-4 font-serif font-semibold leading-tight text-foreground decoration-1 underline-offset-4 group-hover:underline ${lead ? "text-2xl lg:text-3xl" : "text-lg"}`}>
        {member.name}
      </p>
      <p className={`mt-1.5 line-clamp-3 break-words text-muted-foreground ${lead ? "text-base" : "text-sm"}`}>{stripMarkdown(member.translations?.[0]?.role)}</p>
    </Link>
  );
}

/** L'équipe : le premier membre (la direction) en grand, les suivants en retrait. */
export default function TeamSection({ team }: { team: TeamMember[] }) {
  const t = useTranslations("HomePage.team");
  const [lead, ...rest] = (team ?? []).slice(0, 4);
  if (!lead) return null;

  return (
    <section id="team" className="bg-background px-6 py-24 lg:px-12 lg:py-36">
      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-12">
        <div className="order-2 lg:order-1 lg:col-span-5">
          <Portrait member={lead} lead />
        </div>
        <div className="order-1 flex flex-col justify-between lg:order-2 lg:col-span-7">
          <div>
            <RiseTitle text={t("title")} className="text-5xl text-foreground lg:text-8xl" />
            <p className="mt-6 max-w-[42ch] text-lg leading-relaxed text-muted-foreground">{t("description")}</p>
            <Link href="/team" className={`${TEXT_LINK} mt-6 text-foreground`}>
              {t("read_more")}
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="mt-16 hidden grid-cols-3 gap-6 lg:grid">
            {rest.map((m, i) => (
              <Portrait key={m.slug ?? i} member={m} delay={0.12 * (i + 1)} />
            ))}
          </div>
        </div>
        {/* Téléphone : les suivants passent sous le grand portrait et glissent du doigt */}
        <div className="order-3 -mx-6 flex snap-x gap-4 overflow-x-auto px-6 pb-2 [scrollbar-width:none] lg:hidden">
          {rest.map((m, i) => (
            <div key={m.slug ?? i} className="w-[58vw] max-w-[260px] shrink-0 snap-start scroll-ml-6">
              <Portrait member={m} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
