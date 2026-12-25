import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { getRequestSiteUrl } from "@/lib/site-url";
import { routing } from "@/i18n/routing";

const ROUTES = [
  "",
  "/about",
  "/clinique",
  "/publications",
  "/media-center",
  "/announcements",
  "/team",
  "/contact",
  "/legal",
  "/privacy",
  "/security",
];

/** Une entrée par langue, chacune indiquant ses équivalents. */
function entries(base: string, path: string, priority: number, lastModified?: Date): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(routing.locales.map((l) => [l, `${base}/${l}${path}`]));
  return routing.locales.map((l) => ({
    url: languages[l],
    ...(lastModified ? { lastModified } : {}),
    changeFrequency: "weekly" as const,
    priority,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = await getRequestSiteUrl();

  // Base muette : le plan garde au moins les pages fixes.
  const [articles, members] = await Promise.all([
    db.article
      .findMany({
        where: { translations: { some: { status: "PUBLISHED" } } },
        select: { slug: true, updatedAt: true },
      })
      .catch(() => []),
    db.member.findMany({ where: { slug: { not: "" } }, select: { slug: true } }).catch(() => []),
  ]);

  return [
    ...ROUTES.flatMap((r) => entries(base, r, r === "" ? 1 : 0.8)),
    ...articles.flatMap((a) => entries(base, `/publications/${encodeURIComponent(a.slug)}`, 0.7, a.updatedAt)),
    ...members.flatMap((m) => entries(base, `/team/${encodeURIComponent(m.slug)}`, 0.5)),
  ];
}
