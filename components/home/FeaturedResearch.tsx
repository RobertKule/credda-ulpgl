"use client";

import { ArrowUpRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/navigation";
import SafeImage from "@/components/ui/SafeImage";
import { stripMarkdown } from "@/lib/markdown-text";
import { ClipReveal, RiseTitle, TEXT_LINK } from "@/components/home/motion";
import type { ResearchArticle } from "@/components/home/ResearchSection";

/** Publications en « une » : la plus récente en grand, les suivantes en liste. */
export default function FeaturedResearch({ research }: { research: ResearchArticle[] }) {
  const t = useTranslations("HomePage.research");
  const locale = useLocale();
  const [lead, ...rest] = (research ?? []).filter((r) => r.translations?.[0]?.title).slice(0, 4);
  if (!lead) return null;

  const date = (d?: string | Date) =>
    d ? new Date(d).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "";
  const meta = (r: ResearchArticle) => [r.category?.translations?.[0]?.name, date(r.createdAt)].filter(Boolean).join(" · ");

  return (
    <div className="px-6 lg:px-12">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <RiseTitle text={t.markup("title_insight", { span: (c) => c })} className="max-w-[12ch] text-5xl text-foreground lg:text-8xl" />
        <Link href="/publications" className={`${TEXT_LINK} text-foreground md:mb-3`}>
          {t("cta_view_all")}
          <ArrowUpRight size={17} />
        </Link>
      </div>

      <div className="mt-12 grid gap-x-12 gap-y-14 lg:mt-20 lg:grid-cols-12">
        <Link href={`/publications/${lead.id}`} className="group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 lg:col-span-7">
          <ClipReveal className="relative aspect-[4/3] bg-muted lg:aspect-[16/11]">
            <SafeImage
              src={lead.mainImage}
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          </ClipReveal>
          <p className="mt-6 text-sm text-muted-foreground">{meta(lead)}</p>
          <h3 className="mt-2 max-w-[28ch] font-serif text-2xl font-semibold leading-[1.18] tracking-[-0.015em] text-foreground decoration-1 underline-offset-[6px] group-hover:underline lg:text-[2.6rem]">
            {lead.translations![0].title}
          </h3>
          {lead.translations![0].excerpt && (
            <p className="mt-4 line-clamp-3 max-w-[60ch] text-base leading-relaxed text-muted-foreground">{stripMarkdown(lead.translations![0].excerpt)}</p>
          )}
        </Link>

        <ul className="lg:col-span-5">
          {rest.map((r) => (
            <li key={r.id} className="border-t border-foreground/15 last:border-b">
              <Link href={`/publications/${r.id}`} className="group flex items-start gap-6 py-7 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:py-8">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-muted-foreground">{meta(r)}</span>
                  <span className="mt-2 line-clamp-4 block font-serif text-lg font-semibold leading-snug text-foreground decoration-1 underline-offset-4 group-hover:underline lg:text-xl">
                    {r.translations![0].title}
                  </span>
                </span>
                <span className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden bg-muted lg:w-32">
                  <SafeImage
                    src={r.mainImage}
                    alt=""
                    fill
                    sizes="128px"
                    className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
