// app/[locale]/team/page.tsx
import type { Metadata } from "next";
import { localePageMetadata } from "@/lib/page-metadata";
import { sql } from "@/lib/db";
import { SearchX } from "lucide-react";
import { getTranslations } from "next-intl/server";
import StandardGlobalCTA from "@/components/shared/StandardGlobalCTA";
import TeamHero from "@/components/team/TeamHero";
import TeamDirectory, { type TeamMemberCard, type SocialKind } from "@/components/team/TeamDirectory";
import { stripMarkdown } from "@/lib/markdown-text";

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return localePageMetadata(locale, "team");
}

export default async function TeamPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'TeamPage' });
  const t_cta = await getTranslations({ locale, namespace: 'HomePage.cta' });

  interface MemberPageSqlResult {
    id: string;
    name: string;
    slug: string;
    image?: string | null;
    email?: string | null;
    facebook?: string | null;
    linkedin?: string | null;
    twitter?: string | null;
    whatsapp?: string | null;
    youtube?: string | null;
    website?: string | null;
    tiktok?: string | null;
    order: number;
    translations: { role: string; bio: string }[];
  }

  const members = (await sql`
    SELECT m.*, 
      (SELECT json_agg(t) FROM "MemberTranslation" t WHERE t."memberId" = m.id AND t.language = ${locale}) as translations
    FROM "Member" m
    ORDER BY m."order" ASC
  `.catch(() => [])) as MemberPageSqlResult[];

  const cards: TeamMemberCard[] = members.map((m) => {
    const content = m.translations?.[0] || { role: "", bio: "" };
    const wa = m.whatsapp ? `https://wa.me/${m.whatsapp.replace(/[^0-9]/g, "")}` : null;
    const candidates: [SocialKind, string | null | undefined][] = [
      ["email", m.email ? `mailto:${m.email}` : null],
      ["linkedin", m.linkedin],
      ["twitter", m.twitter],
      ["facebook", m.facebook],
      ["whatsapp", wa],
      ["youtube", m.youtube],
      ["tiktok", m.tiktok],
      ["website", m.website],
    ];
    const excerpt = stripMarkdown(content.bio);
    return {
      id: m.id,
      name: m.name,
      slug: m.slug,
      image: m.image ? m.image.replace(/\\/g, "/").replace(/^public\//, "/") : null,
      role: stripMarkdown(content.role).slice(0, 140),
      excerpt: excerpt.length > 260 ? `${excerpt.slice(0, 257).trimEnd()}…` : excerpt,
      socials: candidates.filter((c): c is [SocialKind, string] => !!c[1]).map(([kind, href]) => ({ kind, href })),
    };
  });

  return (
    <main className="min-h-screen bg-background selection:bg-primary selection:text-primary-foreground">
      <TeamHero />

      <section className="px-6 pb-24 pt-12 lg:pb-32 lg:pt-16">
        <div className="container mx-auto">
          {cards.length > 0 ? (
            <TeamDirectory members={cards} />
          ) : (
            <div className="rounded-3xl border border-dashed border-border/50 bg-muted/10 py-40 text-center">
              <SearchX size={64} className="mx-auto mb-8 text-muted-foreground/20" />
              <h2 className="mb-4 font-serif text-2xl font-bold text-foreground">{t("empty.title")}</h2>
              <p className="mx-auto max-w-sm font-light text-muted-foreground">{t("empty.description")}</p>
            </div>
          )}
        </div>
      </section>

      <StandardGlobalCTA
        title={(t_cta.raw("title") as string).replace(/<span>|<\/span>/g, "")}
        subtitle={t_cta("collaboration")}
        buttonText={t_cta("partner")}
        href="/contact"
        bgImage="/images/home/cta.jpg"
      />
    </main>
  );
}
