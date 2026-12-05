/**
 * URL publique absolue du site.
 *
 * Les robots des reseaux sociaux ne suivent pas les chemins relatifs : les
 * images Open Graph doivent etre servies par une URL absolue. Next.js resout
 * les chemins relatifs des metadonnees contre `metadataBase`, d'ou ce point
 * unique de verite.
 */
export function getSiteUrl(): string {
  const candidate =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "http://localhost:3000";
  return candidate.replace(/\/+$/, "");
}

/** Transforme un chemin ou une URL en URL absolue servable publiquement. */
export function absoluteUrl(path?: string | null): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${getSiteUrl()}/${String(path).replace(/^\/+/, "")}`;
}

/** Image institutionnelle de repli, deja presente dans le projet. */
export const FALLBACK_OG_IMAGE = "/images/hero/bureauCredda.jpg";
