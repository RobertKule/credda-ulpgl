import { sql } from "@/lib/db";
import { LoginForm } from "@/components/auth/LoginForm";
import LoginShowcase, { type LoginSlide } from "@/components/auth/LoginShowcase";
import { loginRedirect } from "@/lib/login-redirect";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";

// Les publications mises en avant changent : la page ne doit pas être figée au build.
export const dynamic = "force-dynamic";

interface SlideRow {
  id: string;
  slug: string | null;
  mainImage: string;
  date: Date | string | null;
  title: string | null;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "LoginPage" });
  return { title: t("title"), robots: { index: false } };
}

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  const { locale } = await params;
  const { callbackUrl } = await searchParams;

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
        <LoginForm redirectTo={loginRedirect(callbackUrl, locale)} />
      </section>
      <aside className="relative order-1 h-28 sm:h-44 lg:order-2 lg:h-auto lg:w-[56%]">
        <LoginShowcase slides={slides} locale={locale} />
      </aside>
    </main>
  );
}
