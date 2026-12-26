// app/[locale]/team/[slug]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { stripMarkdown } from "@/lib/markdown-text";
import MemberProfile from "@/components/team/MemberProfile";
import { memberImage, socialsOf } from "@/components/team/socials";

interface Props {
  params: Promise<{ slug: string; locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const t = await getTranslations({ locale, namespace: "TeamPage.meta" });
  const member = await db.member.findUnique({ where: { slug } });

  if (!member) return { title: t("notFound") };
  return {
    title: `${member.name} | CREDDA`,
    description: t("description", { name: member.name }),
  };
}

export default async function MemberDetailPage({ params }: Props) {
  const { slug, locale } = await params;

  const [member, everyone] = await Promise.all([
    db.member.findUnique({
      where: { slug },
      include: { translations: { where: { language: locale } } },
    }),
    // La page reste lisible même si cette liste ne répond pas.
    db.member.findMany({ select: { slug: true, name: true, image: true }, orderBy: { order: "asc" } }).catch(() => []),
  ]);
  if (!member) notFound();

  const content = member.translations[0];
  // Les suivants dans l'ordre de l'équipe, en reprenant au début après le dernier.
  const at = everyone.findIndex((m) => m.slug === slug);
  const others = [...everyone.slice(at + 1), ...everyone.slice(0, at)].slice(0, 8);

  return (
    <MemberProfile
      locale={locale}
      member={{
        name: member.name,
        image: memberImage(member.image),
        role: stripMarkdown(content?.role).slice(0, 220),
        socials: socialsOf(member),
        expertise: [...new Set((content?.expertise ?? "").split(",").map((e) => e.trim()).filter(Boolean))],
        bio: content?.bio,
        education: content?.education,
        researchAxes: content?.researchAxes,
      }}
      others={others.map((m) => ({ ...m, image: memberImage(m.image) }))}
    />
  );
}
