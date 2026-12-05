// app/[locale]/announcements/page.tsx
import type { Metadata } from "next";
import { sql } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { Megaphone, AlertTriangle, Info, CalendarDays } from "lucide-react";
import EditorialPageHero from "@/components/shared/EditorialPageHero";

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

/** Une annonce est expiree si sa date de fin est passee. */
function isExpired(expiresAt: string | null): boolean {
  return expiresAt ? new Date(expiresAt).getTime() < Date.now() : false;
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
  const t = await getTranslations("AnnouncementsPage");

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
    ORDER BY a."isActive" DESC, a."createdAt" DESC
  `.catch((e) => {
    console.error("[ANNOUNCEMENTS] requête échouée :", e instanceof Error ? e.message : e);
    return [];
  })) as AnnouncementRow[];

  const items = announcements
    .map((a) => ({ ...a, body: a.translations?.[0] }))
    .filter((a) => a.body?.content);

  const priorityStyle = (p: string | null) => {
    switch ((p || "INFO").toUpperCase()) {
      case "CRITICAL":
        return { label: t("priorityCRITICAL"), Icon: AlertTriangle, cls: "bg-red-500/10 text-red-600 border-red-500/25 dark:text-red-400" };
      case "WARNING":
        return { label: t("priorityWARNING"), Icon: AlertTriangle, cls: "bg-amber-500/10 text-amber-600 border-amber-500/25 dark:text-amber-400" };
      default:
        return { label: t("priorityINFO"), Icon: Info, cls: "bg-primary/10 text-primary border-primary/25" };
    }
  };

  return (
    <main className="min-h-screen bg-background">
      <EditorialPageHero title={t("title")} subtitle={t("subtitle")} badge={t("badge")} />

      <section className="py-16 lg:py-24 px-6 lg:px-12">
        <div className="container mx-auto max-w-3xl">
          {items.length > 0 ? (
            <ul className="space-y-5">
              {items.map((a) => {
                const { label, Icon, cls } = priorityStyle(a.priority);
                const expired = isExpired(a.expiresAt);
                const live = a.isActive && !expired;
                return (
                  <li
                    key={a.id}
                    className="bg-card/50 backdrop-blur-sm border border-border/50 p-6 md:p-8 rounded-md"
                  >
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold uppercase tracking-widest ${cls}`}>
                        <Icon size={12} />
                        {label}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest ${
                          live ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {expired ? t("expired") : live ? t("active") : t("archived")}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground ml-auto">
                        <CalendarDays size={13} />
                        {t("publishedOn")}{" "}
                        {new Date(a.createdAt).toLocaleDateString(locale, {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </span>
                    </div>

                    {a.body?.title && (
                      <h2 className="text-xl md:text-2xl font-serif font-bold text-foreground leading-snug mb-3">
                        {a.body.title}
                      </h2>
                    )}

                    <p className="text-base text-foreground/80 leading-relaxed whitespace-pre-line">
                      {a.body?.content}
                    </p>

                    {a.expiresAt && (
                      <p className="mt-4 text-xs text-muted-foreground">
                        {t("expiresOn")}{" "}
                        {new Date(a.expiresAt).toLocaleDateString(locale, {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="text-center py-20 border border-dashed border-border rounded-md bg-muted/20">
              <Megaphone className="w-10 h-10 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-foreground font-semibold">{t("empty")}</p>
              <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">{t("emptyHint")}</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
