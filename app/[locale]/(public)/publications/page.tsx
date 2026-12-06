import { mapArticleToEditorial } from "@/lib/data-transformers";
import type { Metadata } from "next";
import { localePageMetadata } from "@/lib/page-metadata";
import { getTranslations } from "next-intl/server";
import { sql } from "@/lib/db";
import PublicationExplorer from "@/components/about/PublicationExplorer";
import { EditorialItem } from "@/types/editorial";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return localePageMetadata(locale, "publications");
}

interface ArticleTranslation {
  language: string;
  title: string;
  content: string;
  excerpt: string | null;
  status: string;
}

interface RawArticle {
  id: string;
  slug: string;
  domain: string;
  published: boolean;
  featured: boolean;
  mainImage: string | null;
  videoUrl: string | null;
  categoryId: string;
  createdAt: Date;
  updatedAt: Date;
  translations: ArticleTranslation[] | null;
  categoryName?: string;
  publishedAt?: Date;
}

export default async function PublicationsPage({ 
  params 
}: { 
  params: Promise<{ locale: string }> 
}) {
  const { locale } = await params;
  const t = await getTranslations("PublicationsPage");

  // FETCH ARTICLES
  const articlesData = await sql`
      SELECT a.*, 
        (SELECT json_agg(t) FROM "ArticleTranslation" t WHERE t."articleId" = a.id AND t.language = ${locale}) as translations,
        (SELECT ct.name FROM "CategoryTranslation" ct WHERE ct."categoryId" = a."categoryId" AND ct.language = ${locale} LIMIT 1) as "categoryName"
      FROM "Article" a
      WHERE EXISTS (
        SELECT 1 FROM "ArticleTranslation" t 
        WHERE t."articleId" = a.id AND t.language = ${locale} AND t.status::text = 'PUBLISHED'
      )
      ORDER BY COALESCE(a."publishedAt", a."createdAt") DESC
  `.catch(() => []);

  // Transform data
  const mappedArticles: EditorialItem[] = (articlesData as RawArticle[]).map(mapArticleToEditorial);

  // Only use articles for the new architecture
  const allEditorials = [...mappedArticles].sort((a, b) =>
    b.createdAt.getTime() - a.createdAt.getTime()
  );

  return (
    <main className="min-h-screen bg-background selection:bg-primary selection:text-primary-foreground overflow-x-hidden">

      {/* ══════════════════════════════════════════════════════════════
          EN-TÊTE ÉDITORIAL — titre et intention, sans bandeau générique
      ══════════════════════════════════════════════════════════════ */}
      <section className="relative pt-32 lg:pt-44 pb-12 lg:pb-16 overflow-hidden bg-gradient-to-b from-primary/10 via-background to-background dark:from-primary/15">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(201,168,76,0.10),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_20%_0%,rgba(201,168,76,0.15),transparent_65%)] pointer-events-none" />

        <div className="container mx-auto px-6 lg:px-12 relative z-10">
          <h1
            className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-foreground leading-[1.05] tracking-tight max-w-4xl"
            dangerouslySetInnerHTML={{
              __html: (t.raw("header.title") as string).replace(
                "<span>",
                '<span class="text-primary italic font-normal">'
              )
            }}
          />

          <div className="mt-8 flex items-start gap-6 max-w-3xl">
            <span className="hidden sm:block w-14 h-px bg-foreground/40 mt-3 shrink-0" aria-hidden />
            <p className="text-base md:text-lg text-muted-foreground font-light leading-relaxed">
              {t("header.description")}
            </p>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          PARCOURS PAR CATÉGORIE — tout le fonds, sans pagination
      ══════════════════════════════════════════════════════════════ */}
      <PublicationExplorer
        initialArticles={allEditorials}
        locale={locale}
      />
    </main>
  );
}