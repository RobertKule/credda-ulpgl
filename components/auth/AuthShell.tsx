import { sql } from "@/lib/db";
import LoginShowcase, { type LoginSlide } from "@/components/auth/LoginShowcase";

interface SlideRow {
  id: string;
  slug: string | null;
  mainImage: string;
  date: Date | string | null;
  title: string | null;
}

/** Formulaire à gauche, dernières publications à droite : connexion et nouveau mot de passe. */
export default async function AuthShell({ locale, children }: { locale: string; children: React.ReactNode }) {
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

  return (
    <main className="relative flex flex-col bg-background lg:min-h-[calc(100svh-5rem)] lg:flex-row">
      <section className="order-2 flex items-center justify-center px-6 pb-16 pt-4 sm:px-12 lg:order-1 lg:w-[44%] lg:py-14">
        {children}
      </section>
      <aside className="relative order-1 h-28 sm:h-44 lg:order-2 lg:h-auto lg:w-[56%]">
        <LoginShowcase slides={slides} locale={locale} />
      </aside>
    </main>
  );
}
