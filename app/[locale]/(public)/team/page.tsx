// app/[locale]/team/page.tsx
import type { Metadata } from "next";
import { localePageMetadata } from "@/lib/page-metadata";
import { sql } from "@/lib/db";
import { stripMarkdown } from "@/lib/markdown-text";
import TeamContact, { TeamEmpty } from "@/components/team/TeamContact";
import TeamDirectory, { type TeamMemberCard } from "@/components/team/TeamDirectory";
import { memberImage, socialsOf } from "@/components/team/socials";

interface Props {
  params: Promise<{ locale: string }>;
}

interface MemberRow {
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
  translations: { role: string }[] | null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return localePageMetadata(locale, "team");
}

export default async function TeamPage({ params }: Props) {
  const { locale } = await params;

  const rows = (await sql`
    SELECT m.*, 
      (SELECT json_agg(t) FROM "MemberTranslation" t WHERE t."memberId" = m.id AND t.language = ${locale}) as translations
    FROM "Member" m
    ORDER BY m."order" ASC
  `.catch(() => [])) as MemberRow[];

  const members: TeamMemberCard[] = rows.map((m) => ({
    id: m.id,
    name: m.name,
    slug: m.slug,
    image: memberImage(m.image),
    role: stripMarkdown(m.translations?.[0]?.role).slice(0, 140),
    socials: socialsOf(m),
  }));

  if (members.length === 0) return <TeamEmpty locale={locale} />;
  return (
    <>
      <TeamDirectory members={members} />
      <TeamContact locale={locale} />
    </>
  );
}
