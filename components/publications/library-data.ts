import { sql } from "@/lib/db";
import { getReadingTime } from "@/lib/reading-time";
import { keyOf, type LibraryDoc, type LibraryPdf, type LibraryPerson } from "./library";

/** Lecture du fonds, côté serveur. Le corps des textes reste ici : le téléphone ne reçoit que le registre. */

interface RawArticle {
  id: string;
  mainImage: string | null;
  videoUrl: string | null;
  createdAt: Date;
  publishedAt: Date | null;
  title: string | null;
  excerpt: string | null;
  content: string | null;
  categoryName: string | null;
  categorySlug: string | null;
}

const GOMA = "Africa/Lubumbashi";

export async function getLibrary(locale: string): Promise<LibraryDoc[]> {
  const rows = (await sql`
    SELECT a.id, a."mainImage", a."videoUrl", a."createdAt", a."publishedAt", t.title, t.excerpt, t.content,
      (SELECT ct.name FROM "CategoryTranslation" ct WHERE ct."categoryId" = a."categoryId" AND ct.language = ${locale} LIMIT 1) as "categoryName",
      (SELECT c.slug FROM "Category" c WHERE c.id = a."categoryId") as "categorySlug"
    FROM "Article" a
    JOIN "ArticleTranslation" t ON t."articleId" = a.id AND t.language = ${locale} AND t.status::text = 'PUBLISHED'
    ORDER BY COALESCE(a."publishedAt", a."createdAt") DESC
  `.catch(() => [])) as RawArticle[];

  const format = (options: Intl.DateTimeFormatOptions) => {
    const f = new Intl.DateTimeFormat(locale, { ...options, timeZone: GOMA });
    return (d: Date) => f.format(d);
  };
  const year = format({ year: "numeric" });
  const month = format({ month: "long" });
  const day = format({ day: "numeric" });
  const full = format({ day: "numeric", month: "long", year: "numeric" });

  return rows.map((a) => {
    // La date éditoriale prime sur la date de création.
    const date = new Date(a.publishedAt ?? a.createdAt);
    const category = a.categoryName?.trim() ?? "";
    return {
      id: a.id,
      title: a.title?.trim() || "CREDDA",
      excerpt: a.excerpt?.trim() ?? "",
      image: a.mainImage,
      // L'administration enregistre le PDF joint dans `videoUrl`.
      pdf: /\.pdf($|[?#])/i.test(a.videoUrl ?? ""),
      category,
      // Le même dans les trois langues : changer de langue garde le filtre.
      categoryKey: category ? a.categorySlug || keyOf(category) : "",
      year: year(date),
      month: month(date),
      day: day(date),
      date: full(date),
      iso: date.toISOString(),
      minutes: a.content?.trim() ? getReadingTime(a.content) : null,
    };
  });
}

export async function getPeople(locale: string): Promise<LibraryPerson[]> {
  const rows = (await sql`
    SELECT m.id, m.slug, COALESCE(NULLIF(t.name, ''), m.name) as name, t.role
    FROM "Member" m
    LEFT JOIN "MemberTranslation" t ON t."memberId" = m.id AND t.language = ${locale}
    ORDER BY m."order" ASC
  `.catch(() => [])) as { id: string; slug: string; name: string; role: string | null }[];
  return rows.filter((m) => m.name).map((m) => ({ ...m, role: m.role?.trim() ?? "" }));
}

export async function getPdfs(locale: string): Promise<LibraryPdf[]> {
  const rows = (await sql`
    SELECT p.id, p.year, p."pdfUrl", t.title, t.authors
    FROM "Publication" p
    JOIN "PublicationTranslation" t ON t."publicationId" = p.id AND t.language = ${locale} AND t.status::text = 'PUBLISHED'
    ORDER BY p.year DESC, p."createdAt" DESC
  `.catch(() => [])) as { id: string; year: number; pdfUrl: string; title: string; authors: string }[];
  return rows.map((p) => ({ id: p.id, title: p.title, authors: p.authors, year: String(p.year), url: p.pdfUrl }));
}
