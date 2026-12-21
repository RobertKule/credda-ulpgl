import { mapArticleToEditorial } from "@/lib/data-transformers";
import type { Metadata } from "next";
import { localePageMetadata } from "@/lib/page-metadata";
import { sql } from "@/lib/db";
import PublicationExplorer from "@/components/about/PublicationExplorer";
import PublicationsHero from "@/components/about/PublicationsHero";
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
    <main className="min-h-screen bg-background selection:bg-primary selection:text-primary-foreground overflow-x-clip">

      {/* Bannière : deux images fixes, message qui change */}
      <PublicationsHero />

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