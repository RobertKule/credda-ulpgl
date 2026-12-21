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

/**
 * URL publique du site telle que le VISITEUR l'utilise : le domaine de la
 * requete en cours (domaine personnalise, sous-domaine Vercel, localhost...).
 * Aucune variable d'environnement a modifier ni domaine ecrit en dur.
 *
 * Repli sur getSiteUrl() hors requete ou si l'hote est illisible.
 * Reserve aux pages deja dynamiques : lire les en-tetes rend la page dynamique.
 */
export async function getRequestSiteUrl(): Promise<string> {
  try {
    const { headers } = await import("next/headers");
    const h = await headers();
    // Derriere Vercel ou un proxy, l'hote reel du visiteur est dans x-forwarded-host.
    const host = (h.get("x-forwarded-host") || h.get("host") || "").split(",")[0].trim();
    // Garde-fou : un nom d'hote valide, avec port eventuel, rien d'autre.
    if (!/^[a-z0-9.-]+(:\d{1,5})?$/i.test(host)) return getSiteUrl();
    const forwardedProto = (h.get("x-forwarded-proto") || "").split(",")[0].trim();
    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:|$)/i.test(host);
    const proto = forwardedProto === "http" || forwardedProto === "https"
      ? forwardedProto
      : isLocal ? "http" : "https";
    return `${proto}://${host}`;
  } catch {
    return getSiteUrl();
  }
}

/** Transforme un chemin ou une URL en URL absolue servable publiquement. */
export function absoluteUrl(path?: string | null, base: string = getSiteUrl()): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${base}/${String(path).replace(/^\/+/, "")}`;
}

/** Image institutionnelle de repli, deja presente dans le projet. */
export const FALLBACK_OG_IMAGE = "/images/hero/bureauCredda.jpg";
