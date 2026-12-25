// app/[locale]/publications/[slug]/page.tsx
import { sql } from "@/lib/db";
import { notFound } from "next/navigation";
import { Calendar, ArrowLeft, Download, Clock, BookOpen, FileText } from "lucide-react";
import Link from "next/link";
import { Metadata } from "next";
import { ArticleWithTranslations } from "@/types/content";
import WordReveal from "@/components/about/WordReveal";
import { getTranslations } from "next-intl/server";
import SafeImage from "@/components/ui/SafeImage";
import ShareButtons from "@/components/public/ShareButtons";
import ArticleMarkdown from "./ArticleMarkdown";
import { getReadingTime } from "@/lib/reading-time";
import { getRequestSiteUrl, absoluteUrl, FALLBACK_OG_IMAGE } from "@/lib/site-url";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const t_meta = await getTranslations({ locale, namespace: "metadata.publications" });

  try {
    // La recherche se faisait uniquement sur le slug, alors que la page elle-meme
    // accepte aussi l'identifiant : une URL par identifiant ne produisait donc
    // aucune metadonnee propre.
    const [article] = (await sql`
      SELECT a.*, 
        (SELECT json_agg(t) FROM "ArticleTranslation" t WHERE t."articleId" = a.id AND t.language = ${locale}) as translations
      FROM "Article" a
      WHERE (a.slug = ${slug} OR a.id = ${slug})
        AND EXISTS (SELECT 1 FROM "ArticleTranslation" s WHERE s."articleId" = a.id AND s.status::text = 'PUBLISHED')
    `) as ArticleWithTranslations[];

    if (!article) return { title: t_meta("title") };
    const content = article.translations?.[0];

    const title = content?.title || t_meta("title");
    const description = content?.excerpt || t_meta("description");
    const siteUrl = await getRequestSiteUrl();
    const url = `${siteUrl}/${locale}/publications/${article.slug || slug}`;
    const image = absoluteUrl(article.mainImage, siteUrl) || absoluteUrl(FALLBACK_OG_IMAGE, siteUrl)!;

    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: {
        type: "article",
        siteName: "CREDDA-ULPGL",
        locale,
        url,
        title,
        description,
        publishedTime: article.createdAt ? new Date(article.createdAt).toISOString() : undefined,
        images: [{ url: image, width: 1200, height: 630, alt: title }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [image],
      },
    };
  } catch {
    return { title: t_meta("title") };
  }
}

export default async function PublicationDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const t_ui = await getTranslations("PublicationDetailPage");
  const t_res = await getTranslations("ResearchDetailPage");
  const t_common = await getTranslations("Navigation");

  interface CategoryTranslation {
    language: string;
    name: string;
    categoryId: string;
  }
  interface Media {
    id: string;
    type: string;
    url: string;
    title: string | null;
  }
  interface RecentArticle {
    id: string;
    slug: string | null;
    mainImage: string | null;
    createdAt: string;
    translations: { title: string }[] | null;
  }
  type PublicationSqlResult = ArticleWithTranslations & {
    category_translations: CategoryTranslation[];
    medias: Media[];
  };

  const [articleResult, recentArticlesRaw] = await Promise.all([
    sql`
      SELECT a.*, 
        (SELECT json_agg(t) FROM "ArticleTranslation" t WHERE t."articleId" = a.id AND t.language = ${locale}) as translations,
        (SELECT json_agg(ct) FROM "CategoryTranslation" ct WHERE ct."categoryId" = a."categoryId" AND ct.language = ${locale}) as category_translations,
        (SELECT json_agg(m) FROM "Media" m WHERE m."articleId" = a.id AND m.type::text = 'DOCUMENT') as medias
      FROM "Article" a
      WHERE (a.slug = ${slug} OR a.id = ${slug})
        AND EXISTS (SELECT 1 FROM "ArticleTranslation" s WHERE s."articleId" = a.id AND s.status::text = 'PUBLISHED')
    `.catch(() => [null]),
    sql`
      SELECT a.id, a.slug, a."mainImage", a."createdAt",
        (SELECT json_agg(t) FROM "ArticleTranslation" t WHERE t."articleId" = a.id AND t.language = ${locale}) as translations
      FROM "Article" a
      WHERE (a.slug != ${slug} AND a.id != ${slug}) AND a.published = true
      ORDER BY
        (a."categoryId" = (SELECT "categoryId" FROM "Article" WHERE slug = ${slug} OR id = ${slug} LIMIT 1)) DESC,
        a."createdAt" DESC
      LIMIT 5
    `.catch(() => [])
  ]);

  const article = (articleResult as unknown as PublicationSqlResult[])?.[0];
  if (!article) notFound();

  const content = article.translations?.[0];
  const categoryName = article.category_translations?.[0]?.name || t_ui("badge.research");
  const editorialDate = (article as { publishedAt?: string | Date | null }).publishedAt ?? article.createdAt;
  const date = editorialDate
    ? new Date(editorialDate).toLocaleDateString(locale, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Récent";
  // L'administration enregistre le PDF dans `videoUrl` ; les anciens documents sont dans `medias`.
  // Un vrai lien vidéo n'est pas proposé comme document à télécharger.
  const attached = article.videoUrl && !/youtu\.?be|vimeo|\.(mp4|webm|mov)(\?|$)/i.test(article.videoUrl) ? article.videoUrl : null;
  const pdfFile = attached || article.medias?.find((m) => m.type === "DOCUMENT")?.url || "#";
  // Calcule sur le texte reel, a 200 mots par minute. La page affichait
  // auparavant « 10 min » en dur, quelle que soit la publication.
  const readingTime = getReadingTime(content?.content || "");
  const canonicalUrl = `${await getRequestSiteUrl()}/${locale}/publications/${article.slug || slug}`;

  const recentList = ((recentArticlesRaw as unknown as RecentArticle[]) || [])
    .filter((r) => r.translations?.[0])
    .slice(0, 3);

  return (
    <main className="min-h-screen bg-background selection:bg-primary selection:text-primary-foreground">

      {/* ── 1. EN-TÊTE ÉDITORIAL : catégorie, titre, chapeau, métadonnées ── */}
      <header className="relative pt-28 lg:pt-36 pb-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(22,101,52,0.08),transparent)]" />
        <div className="container mx-auto px-6 relative z-10 max-w-4xl text-center">
          <Link
            href="/publications"
            className="group inline-flex items-center gap-2 text-muted-foreground hover:text-primary text-[11px] font-bold uppercase tracking-[0.25em] mb-10 transition-colors"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
            {t_ui("back")}
          </Link>

          <div className="flex items-center justify-center gap-3 mb-6">
            <span className="px-3.5 py-1.5 bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest rounded-full">
              {categoryName}
            </span>
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">
              <Clock size={13} />
              {t_res("readingTime", { time: readingTime })}
            </span>
          </div>

          <h1 className="text-3xl md:text-5xl lg:text-6xl font-serif font-bold text-foreground leading-[1.08] tracking-tight text-balance">
            <WordReveal text={content?.title || ""} as="span" className="text-foreground" stagger={0.04} />
          </h1>

          {content?.excerpt && (
            <p className="mt-8 mx-auto max-w-2xl text-lg md:text-xl text-muted-foreground font-light leading-relaxed text-pretty">
              {content.excerpt}
            </p>
          )}

          {/* Barre de métadonnées */}
          <div className="mt-10 mx-auto inline-flex flex-wrap items-center justify-center gap-x-8 gap-y-4 rounded-2xl border border-border/50 bg-card/60 backdrop-blur px-6 py-4">
            <div className="flex items-center gap-3 text-left">
              <span className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                <Calendar size={16} />
              </span>
              <span>
                <span className="block text-[9px] text-muted-foreground uppercase tracking-widest">Date</span>
                <span className="block text-sm font-semibold text-foreground">{date}</span>
              </span>
            </div>

            {article.domain && (
              <div className="flex items-center gap-3 text-left">
                <span className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <BookOpen size={16} />
                </span>
                <span>
                  <span className="block text-[9px] text-muted-foreground uppercase tracking-widest">{t_common("research")}</span>
                  <span className="block text-sm font-semibold text-foreground">{article.domain}</span>
                </span>
              </div>
            )}

            {pdfFile !== "#" && (
              <a
                href={pdfFile}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-primary text-primary-foreground text-[11px] font-bold uppercase tracking-widest hover:opacity-90 transition-opacity shadow-md shadow-primary/20"
              >
                <Download size={14} />
                {t_ui("actions.download")}
              </a>
            )}
          </div>
        </div>
      </header>

      {/* ── 2. IMAGE DE COUVERTURE ── */}
      {article.mainImage && (
        <section className="pb-6 lg:pb-10">
          <div className="container mx-auto px-6 max-w-6xl">
            <div className="w-full relative aspect-[16/9] lg:aspect-[21/9] rounded-3xl overflow-hidden shadow-2xl shadow-black/10 border border-border/20 bg-muted/10">
              <SafeImage
                src={article.mainImage}
                alt={content?.title || ""}
                fill
                priority
                sizes="(max-width: 1152px) 100vw, 1152px"
                className="object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* ── 3. CONTENU : colonne de lecture étroite ── */}
      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-[720px]">
            {content?.content ? (
              <ArticleMarkdown content={content.content} />
            ) : (
              <div className="text-center py-20">
                <FileText className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                <p className="text-muted-foreground italic text-sm">
                  Aucun contenu détaillé disponible pour cet article.
                </p>
              </div>
            )}

            {/* Pied d'article : partage */}
            <div className="mt-14 pt-8 border-t border-border/40">
              <ShareButtons
                url={canonicalUrl}
                title={content?.title || ""}
                description={content?.excerpt || ""}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. À LIRE AUSSI ── */}
      {recentList.length > 0 && (
        <section className="py-16 lg:py-20 border-t border-border/30 bg-muted/20">
          <div className="container mx-auto px-6 max-w-6xl">
            <div className="flex items-end justify-between mb-10">
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
                À lire aussi
              </h2>
              <Link
                href="/publications"
                className="text-[11px] font-bold uppercase tracking-widest text-primary hover:opacity-70 transition-opacity"
              >
                {t_ui("recommendations.cta")}
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {recentList.map((recentArticle) => {
                const recentContent = recentArticle.translations![0];
                return (
                  <Link
                    key={recentArticle.id}
                    href={`/${locale}/publications/${recentArticle.slug || recentArticle.id}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-border/50 bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                      {recentArticle.mainImage && (
                        <SafeImage
                          src={recentArticle.mainImage}
                          alt=""
                          fill
                          sizes="(max-width: 768px) 100vw, 360px"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      )}
                    </div>
                    <div className="p-5">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-2">
                        {new Date(recentArticle.createdAt).toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                      <h3 className="font-serif font-bold text-lg text-foreground leading-snug group-hover:text-primary transition-colors line-clamp-3">
                        {recentContent.title}
                      </h3>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
