import { sql } from "@/lib/db";
import { LoginForm } from "@/components/auth/LoginForm";
import type { LoginSlide } from "@/components/auth/LoginShowcase";

// Les publications mises en avant changent : la page ne doit pas être figée au build.
export const dynamic = "force-dynamic";

interface SlideRow {
  id: string;
  slug: string | null;
  mainImage: string;
  date: Date | string | null;
  title: string | null;
}

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Cinq dernières publications avec image, dans la langue de l'utilisateur.
  const rows = (await sql`
    SELECT a.id, a.slug, a."mainImage",
      COALESCE(a."publishedAt", a."createdAt") AS date,
      (SELECT t.title FROM "ArticleTranslation" t
        WHERE t."articleId" = a.id AND t.language = ${locale} AND t.status::text = 'PUBLISHED'
        LIMIT 1) AS title
    FROM "Article" a
    WHERE a."mainImage" IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM "ArticleTranslation" t
        WHERE t."articleId" = a.id AND t.language = ${locale} AND t.status::text = 'PUBLISHED'
      )
    ORDER BY COALESCE(a."publishedAt", a."createdAt") DESC
    LIMIT 5
  `.catch(() => [])) as SlideRow[];

  const slides: LoginSlide[] = rows
    .filter((r) => r.title)
    .map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title as string,
      image: r.mainImage,
      date: r.date ? new Date(r.date).toISOString() : null,
    }));

  return <LoginForm slides={slides} locale={locale} />;
}
