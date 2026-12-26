// app/[locale]/publications/[slug]/page.tsx
import { sql } from "@/lib/db";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { ArticleWithTranslations } from "@/types/content";
import { getTranslations } from "next-intl/server";
import SafeImage from "@/components/ui/SafeImage";
import ShareButtons from "@/components/public/ShareButtons";
import CitationButton from "@/components/public/CitationButton";
import Avancement from "@/components/lecture/Avancement";
import { SommaireMarge, SommairePliant } from "@/components/lecture/Sommaire";
import { composerArticle } from "@/components/lecture/composer";
import LecteurPdf from "@/components/lecture/LecteurPdf";
import styles from "@/components/lecture/lecture.module.css";
import { Link } from "@/navigation";
import { isFrenchCopy } from "@/lib/article-translations";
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
  publishedAt: string | null;
  translations: { title: string }[] | null;
}
type PublicationSqlResult = ArticleWithTranslations & {
  category_translations: CategoryTranslation[];
  medias: Media[];
  versions: { language: string; title: string }[] | null;
  french: { title: string; content: string; excerpt: string | null } | null;
};

const LANGUES: Record<string, string> = { fr: "Français", en: "English", sw: "Kiswahili" };

function formatDate(value: string | Date | null | undefined, locale: string) {
  if (!value) return null;
  return new Date(value).toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" });
}

export default async function PublicationDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const t = await getTranslations("PublicationDetailPage");
  const tShare = await getTranslations("Share");

  const [articleResult, recentArticlesRaw] = await Promise.all([
    sql`
      SELECT a.*, 
        (SELECT json_agg(t) FROM "ArticleTranslation" t WHERE t."articleId" = a.id AND t.language = ${locale}) as translations,
        (SELECT json_agg(ct) FROM "CategoryTranslation" ct WHERE ct."categoryId" = a."categoryId" AND ct.language = ${locale}) as category_translations,
        (SELECT json_agg(m) FROM "Media" m WHERE m."articleId" = a.id AND m.type::text = 'DOCUMENT') as medias,
        (SELECT json_agg(json_build_object('language', v.language, 'title', v.title)) FROM "ArticleTranslation" v
          WHERE v."articleId" = a.id AND v.status::text = 'PUBLISHED') as versions,
        (SELECT json_build_object('title', f.title, 'content', f.content, 'excerpt', f.excerpt) FROM "ArticleTranslation" f
          WHERE f."articleId" = a.id AND f.language = 'fr') as french
      FROM "Article" a
      WHERE (a.slug = ${slug} OR a.id = ${slug})
        AND EXISTS (SELECT 1 FROM "ArticleTranslation" s WHERE s."articleId" = a.id AND s.status::text = 'PUBLISHED')
    `.catch(() => [null]),
    sql`
      SELECT a.id, a.slug, a."mainImage", a."createdAt", a."publishedAt",
        (SELECT json_agg(t) FROM "ArticleTranslation" t WHERE t."articleId" = a.id AND t.language = ${locale} AND t.status::text = 'PUBLISHED') as translations
      FROM "Article" a
      WHERE (a.slug != ${slug} AND a.id != ${slug}) AND a.published = true
      ORDER BY
        (a."categoryId" = (SELECT "categoryId" FROM "Article" WHERE slug = ${slug} OR id = ${slug} LIMIT 1)) DESC,
        COALESCE(a."publishedAt", a."createdAt") DESC
      LIMIT 8
    `.catch(() => [])
  ]);

  const article = (articleResult as unknown as PublicationSqlResult[])?.[0];
  if (!article) notFound();

  const content = article.translations?.[0];
  const title = content?.title || t("missing.title");
  // En anglais et en kiswahili : dire que c'est une traduction, ou que le texte est resté en français.
  const inFrench = locale !== "fr" && isFrenchCopy(content, article.french);
  const others = content ? [] : (article.versions ?? []).filter((v) => v.language !== locale && LANGUES[v.language]);
  const categoryName = article.category_translations?.[0]?.name;
  const editorialDate = (article as { publishedAt?: string | Date | null }).publishedAt ?? article.createdAt;
  const date = formatDate(editorialDate, locale);
  // L'administration enregistre le PDF dans `videoUrl` ; les anciens documents sont dans `medias`.
  // Un vrai lien vidéo n'est pas proposé comme document à télécharger.
  const attached = article.videoUrl && !/youtu\.?be|vimeo|\.(mp4|webm|mov)(\?|$)/i.test(article.videoUrl) ? article.videoUrl : null;
  const pdfFile = attached || article.medias?.find((m) => m.type === "DOCUMENT")?.url;
  // Calculé sur le texte réel, à 200 mots par minute.
  const readingTime = content?.content ? getReadingTime(content.content) : null;
  const siteUrl = await getRequestSiteUrl();
  const canonicalUrl = `${siteUrl}/${locale}/publications/${article.slug || slug}`;
  const { corps, sommaire } = content?.content ? composerArticle(content.content, title) : { corps: null, sommaire: [] };
  const citation = t("citation.format", { title, date: date ?? "", url: canonicalUrl });

  // Deux articles peuvent porter le même titre : un seul est proposé.
  const seen = new Set([title]);
  const [next, ...more] = ((recentArticlesRaw as unknown as RecentArticle[]) || [])
    .flatMap((r) => {
      const name = r.translations?.[0]?.title;
      if (!name || seen.has(name)) return [];
      seen.add(name);
      return [{ id: r.id, href: `/publications/${r.slug || r.id}`, title: name, image: r.mainImage, date: formatDate(r.publishedAt ?? r.createdAt, locale) }];
    })
    .slice(0, 4);

  const jsonLd = content && {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: content.title,
    description: content.excerpt || undefined,
    image: absoluteUrl(article.mainImage, siteUrl) || undefined,
    datePublished: editorialDate ? new Date(editorialDate).toISOString() : undefined,
    dateModified: article.updatedAt ? new Date(article.updatedAt).toISOString() : undefined,
    inLanguage: inFrench ? "fr" : locale,
    mainEntityOfPage: canonicalUrl,
    publisher: { "@type": "Organization", name: "CREDDA-ULPGL", url: siteUrl },
  };

  return (
    <div className={styles.page}>
      {jsonLd && (
        // Le caractère « < » est échappé : un titre ne peut pas fermer la balise.
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      )}
      {corps && <Avancement cible="texte-article" />}

      <article>
        <header>
          <div className={styles.ouverture}>
            <Link href="/publications" className={styles.retour}>
              {t("back")}
            </Link>
            <h1 className={styles.titre} data-longueur={title.length < 60 ? "court" : title.length < 115 ? "moyen" : "long"}>
              {title}
            </h1>
          </div>

          <div className={styles.planchette}>
            <dl className={styles.reperesArticle} aria-label={t("meta.label")}>
              {date && (
                <div>
                  <dt>{t("meta.date")}</dt>
                  <dd>{date}</dd>
                </div>
              )}
              {categoryName && (
                <div>
                  <dt>{t("meta.category")}</dt>
                  <dd>{categoryName}</dd>
                </div>
              )}
              {article.domain && (
                <div>
                  <dt>{t("meta.domain")}</dt>
                  <dd>{t(`meta.${article.domain}`)}</dd>
                </div>
              )}
              {readingTime && (
                <div>
                  <dt>{t("meta.reading")}</dt>
                  <dd>{t("meta.minutes", { time: readingTime })}</dd>
                </div>
              )}
            </dl>
            {article.mainImage && (
              <div className={styles.photo}>
                <SafeImage src={article.mainImage} alt={title} fill priority sizes="(max-width: 1023px) 100vw, 75vw" />
              </div>
            )}
          </div>
        </header>

        <div className={styles.grille}>
          {sommaire.length > 0 && (
            <aside className={styles.marge}>
              <SommaireMarge entrees={sommaire} titre={t("toc")} />
            </aside>
          )}

          <div className={styles.colonne}>
            {locale !== "fr" && content && (
              <p className={styles.langue}>
                {t(inFrench ? "translation.french" : "translation.automatic")}{" "}
                {!inFrench && (
                  <Link href={`/publications/${article.slug || slug}`} locale="fr" hrefLang="fr">
                    {t("translation.original")}
                  </Link>
                )}
              </p>
            )}
            {content?.excerpt && <p lang={inFrench ? "fr" : undefined} className={styles.chapeau}>{content.excerpt}</p>}

            {pdfFile &&
              (/\.pdf($|[?#])/i.test(pdfFile) ? (
                <LecteurPdf url={pdfFile} />
              ) : (
                <a href={pdfFile} target="_blank" rel="noopener noreferrer" className={styles.document}>
                  <strong>{t("document.title")}</strong>
                </a>
              ))}

            {sommaire.length > 0 && <SommairePliant entrees={sommaire} titre={t("toc")} />}

            {corps ? (
              <div id="texte-article" lang={inFrench ? "fr" : undefined} className={styles.article}>
                {corps}
              </div>
            ) : (
              <div className={styles.article}>
                <p>{others.length ? t("missing.text") : t("empty")}</p>
                {others.length > 0 && (
                  <ul>
                    {others.map((v) => (
                      <li key={v.language} lang={v.language}>
                        {LANGUES[v.language]} :{" "}
                        <Link href={`/publications/${article.slug || slug}`} locale={v.language as "fr" | "en" | "sw"}>
                          {v.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {content && (
          <footer className={styles.pied}>
            <section>
              <h2>{t("citation.title")}</h2>
              <div>
                <p>{citation}</p>
                <CitationButton citation={citation} />
              </div>
            </section>
            <section className={styles.partage}>
              <h2>{tShare("label")}</h2>
              <ShareButtons url={canonicalUrl} title={title} description={content.excerpt || ""} />
            </section>
          </footer>
        )}
      </article>

      {next && (
        <section className={styles.suite} aria-labelledby="a-lire-ensuite">
          <h2 id="a-lire-ensuite">{t("next.title")}</h2>
          <Link href={next.href} className={styles.suivant}>
            <span className={styles.suivantTitre}>{next.title}</span>
            <span className={styles.suivantPhoto}>
              <SafeImage src={next.image} alt="" fill sizes="(max-width: 1023px) 100vw, 75vw" />
            </span>
          </Link>
          <ul>
            {more.map((r) => (
              <li key={r.id}>
                <Link href={r.href}>
                  <span>{r.title}</span>
                  <span>{r.date}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/publications" className={styles.tout}>
            {t("next.all")}
          </Link>
        </section>
      )}
    </div>
  );
}
