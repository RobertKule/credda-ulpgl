import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { TriangleAlert, FileLock2, Users } from "lucide-react";
import { sql } from "@/lib/db";
import { mapArticleToEditorial } from "@/lib/data-transformers";
import DossierHero from "@/components/clinique/DossierHero";
import DomainFolders from "@/components/clinique/DomainFolders";
import CaseSheets from "@/components/clinique/CaseSheets";
import CliniqueRequestForm from "@/components/clinique/CliniqueRequestForm";
import RecentActions from "@/components/clinique/RecentActions";
import css from "@/components/clinique/dossier.module.css";

const NOTICE_ICONS = [Users, FileLock2, TriangleAlert];

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const nav = await getTranslations({ locale, namespace: "Navigation" });
  const t = await getTranslations({ locale, namespace: "ClinicalPage" });
  return {
    title: nav("clinic"),
    description: t("header.description"),
  };
}

interface RawArticle {
  id: string;
  slug: string;
  mainImage: string | null;
  createdAt: Date;
  publishedAt?: Date | null;
  translations: { title: string; content: string; excerpt: string | null }[] | null;
  categoryName?: string | null;
  featured: boolean;
  published: boolean;
  videoUrl: string | null;
}

export default async function CliniquePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const r = await getTranslations({ locale, namespace: "CliniqueRequest" });

  // Dernières actions cliniques : publications du domaine CLINICAL, déjà publiées.
  const rows = (await sql`
    SELECT a.*,
      (SELECT json_agg(t) FROM "ArticleTranslation" t WHERE t."articleId" = a.id AND t.language = ${locale}) AS translations,
      (SELECT ct.name FROM "CategoryTranslation" ct WHERE ct."categoryId" = a."categoryId" AND ct.language = ${locale} LIMIT 1) AS "categoryName"
    FROM "Article" a
    WHERE a.domain::text = 'CLINICAL'
      AND EXISTS (
        SELECT 1 FROM "ArticleTranslation" t
        WHERE t."articleId" = a.id AND t.language = ${locale} AND t.status::text = 'PUBLISHED'
      )
    ORDER BY COALESCE(a."publishedAt", a."createdAt") DESC
    LIMIT 3
  `.catch(() => [])) as RawArticle[];
  const recent = rows.map(mapArticleToEditorial);

  const notice = r.raw("notice.items") as string[];

  // Le gabarit public fournit déjà l'élément <main>.
  return (
    <div className={`${css.page} bg-[var(--desk)] text-foreground`}>
      <DossierHero locale={locale} />
      <DomainFolders locale={locale} />
      <CaseSheets locale={locale} />

      {/* ── La demande : questions à gauche, lettre à droite ── */}
      <section id="demande" aria-labelledby="demande-titre" className="scroll-mt-20 border-t border-[var(--edge)] px-5 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-[1360px]">
          <div className="grid gap-10 lg:grid-cols-[7fr_5fr] lg:gap-16">
            <div>
              <h2 id="demande-titre" className="max-w-[13ch] text-balance font-serif text-4xl font-semibold leading-[1.02] tracking-[-0.03em] lg:text-7xl">
                {r("form.title")}
              </h2>
              <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-[var(--ink-soft)]">{r("form.subtitle")}</p>
            </div>
            <div className="lg:self-end">
              <h3 className="font-serif text-xl font-semibold">{r("notice.title")}</h3>
              <ul className="mt-3 border-t border-[var(--edge)]">
                {notice.map((item, i) => {
                  const Icon = NOTICE_ICONS[i % NOTICE_ICONS.length];
                  return (
                    <li key={item} className={`flex gap-3.5 border-b border-[var(--edge)] py-3.5 text-base leading-relaxed ${i === 2 ? "font-semibold" : ""}`}>
                      <Icon size={20} aria-hidden className="mt-0.5 shrink-0 text-[var(--mark)]" />
                      {item}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
          <CliniqueRequestForm locale={locale} />
        </div>
      </section>

      {recent.length > 0 && <RecentActions items={recent} locale={locale} />}
    </div>
  );
}
