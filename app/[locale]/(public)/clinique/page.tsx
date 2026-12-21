import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArrowRight, ArrowDown } from "lucide-react";
import { sql } from "@/lib/db";
import { mapArticleToEditorial } from "@/lib/data-transformers";
import PublicationCard from "@/components/ui/PublicationCard";
import CliniqueHero from "@/components/clinique/CliniqueHero";
import ValuesOrbit from "@/components/clinique/ValuesOrbit";
import CliniqueRequestForm from "@/components/clinique/CliniqueRequestForm";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import WaveDivider from "@/components/shared/WaveDivider";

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

  const stepItems = r.raw("steps.items") as { title: string; desc: string }[];

  return (
    <main className="min-h-screen bg-background selection:bg-primary selection:text-primary-foreground overflow-x-hidden">
      {/* ── HERO : images fixes en carrousel, message qui change ── */}
      <CliniqueHero />

      {/* ── DOMAINES : diagramme circulaire ── */}
      <section className="container mx-auto px-6 lg:px-12 py-20 lg:py-28">
        <ValuesOrbit />
      </section>

      {/* ── COMMENT ÇA MARCHE : cartes reliées par des flèches ── */}
      <section
        id="etapes"
        className="relative scroll-mt-24 bg-gradient-to-b from-primary/[0.06] via-muted/40 to-primary/[0.06] py-28 shadow-[inset_0_28px_36px_-28px_rgba(0,0,0,0.12),inset_0_-28px_36px_-28px_rgba(0,0,0,0.12)] lg:py-36"
      >
        <WaveDivider position="top" />
        <WaveDivider position="bottom" />
        {/* Motif de points discret, pour la profondeur */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(var(--color-primary,#166534)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]"
          aria-hidden
        />

        <div className="container relative mx-auto px-6 lg:px-12">
          <h2 className="mb-12 text-3xl md:text-4xl font-serif font-bold text-foreground">
            {r("steps.title")}
          </h2>

          <ol className="flex flex-col items-stretch gap-4 lg:flex-row lg:items-stretch lg:gap-0">
            {stepItems.map((s, i) => (
              <li key={s.title} className="flex flex-1 flex-col items-center lg:flex-row">
                <ScrollReveal delay={i * 0.12} className="w-full flex-1">
                  <div className="relative h-full overflow-hidden rounded-2xl border border-border/50 bg-card p-7 shadow-sm">
                    <span className="inline-block rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-primary-foreground">
                      {r("stepLabel", { n: i + 1 })}
                    </span>
                    <span
                      className="pointer-events-none absolute -right-2 -top-4 select-none text-8xl font-serif font-bold text-primary/[0.07]"
                      aria-hidden
                    >
                      {i + 1}
                    </span>
                    <h3 className="mt-5 text-xl font-serif font-bold text-foreground">{s.title}</h3>
                    <p className="mt-2 text-sm font-light leading-relaxed text-muted-foreground">{s.desc}</p>
                  </div>
                </ScrollReveal>

                {i < stepItems.length - 1 && (
                  <span
                    className="my-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-background text-primary lg:mx-3 lg:my-0"
                    aria-hidden
                  >
                    <ArrowRight size={18} className="hidden lg:block" />
                    <ArrowDown size={18} className="lg:hidden" />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── DEMANDE : assistant en étapes ── */}
      <section id="demande" className="container mx-auto scroll-mt-24 px-6 py-16 lg:px-12 lg:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground">{r("form.title")}</h2>
          <p className="mt-3 mb-10 font-light leading-relaxed text-muted-foreground">{r("form.subtitle")}</p>
          <CliniqueRequestForm locale={locale} />
        </div>
      </section>

      {/* ── ACTIONS CLINIQUES RÉCENTES (inchangé) ── */}
      {recent.length > 0 && (
        <section className="border-t border-border/30 bg-muted/20 py-16 lg:py-24">
          <div className="container mx-auto px-6 lg:px-12">
            <h2 className="mb-10 text-3xl md:text-4xl font-serif font-bold text-foreground">
              {r("recent.title")}
            </h2>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {recent.map((doc) => (
                <PublicationCard key={doc.id} doc={doc} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
