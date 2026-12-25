// app/[locale]/announcements/page.tsx
import type { Metadata } from "next";
import { sql } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import AnnouncementsExperience, { type AnnouncementItem } from "@/components/announcements/AnnouncementsExperience";

export const dynamic = "force-dynamic";

interface AnnouncementTranslation {
  language: string;
  title: string | null;
  content: string;
}

interface AnnouncementRow {
  id: string;
  priority: string | null;
  status: string | null;
  isActive: boolean;
  createdAt: string;
  expiresAt: string | null;
  translations: AnnouncementTranslation[] | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AnnouncementsPage" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function AnnouncementsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  /**
   * La requête précédente lisait `content` directement dans la table
   * `announcements`. Cette colonne n'y existe pas : le texte d'une annonce
   * vit dans `AnnouncementTranslation`. PostgreSQL renvoyait donc une erreur,
   * avalée par le `.catch(() => [])`, et la page affichait en permanence
   * « aucune annonce » alors que la base en contenait.
   *
   * Le repli sur n'importe quelle langue est volontaire : une annonce saisie
   * uniquement en français doit rester visible sur les pages anglaise et
   * swahilie plutôt que de disparaître.
   */
  const announcements = (await sql`
    SELECT
      a.id,
      a.priority,
      a.status,
      a."isActive",
      a."createdAt",
      a."expiresAt",
      COALESCE(
        (SELECT json_agg(t) FROM "AnnouncementTranslation" t
          WHERE t."announcementId" = a.id AND t.language = ${locale}),
        (SELECT json_agg(t) FROM "AnnouncementTranslation" t
          WHERE t."announcementId" = a.id)
      ) AS translations
    FROM "announcements" a
    WHERE a.status <> 'SCHEDULED'
    ORDER BY a."createdAt" DESC
  `.catch((e) => {
    console.error("[ANNOUNCEMENTS] requête échouée :", e instanceof Error ? e.message : e);
    return [];
  })) as AnnouncementRow[];

  // Le tri « par échéance » et les états (en cours, sans date limite, terminée)
  // sont calculés côté client, dans le fuseau du centre.
  const items: AnnouncementItem[] = announcements
    .filter((a) => a.translations?.[0]?.content)
    .map((a) => ({
      id: a.id,
      priority: a.priority || "INFO",
      title: a.translations![0].title,
      content: a.translations![0].content,
      createdAt: new Date(a.createdAt).toISOString(),
      expiresAt: a.expiresAt ? new Date(a.expiresAt).toISOString() : null,
      isActive: a.isActive,
    }));

  return (
    <main className="min-h-screen bg-background">
      <AnnouncementsExperience items={items} now={new Date().toISOString()} />
    </main>
  );
}
