// Compteurs en mémoire : propres à chaque instance du serveur. C'est un frein
// contre les abus simples, pas une protection absolue sur un hébergement réparti.
const cache = new Map<string, { count: number; expires: number }>();
const MAX_KEYS = 5000;

export async function rateLimit(key: string, max = 5, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const entry = cache.get(key);

  if (!entry || now > entry.expires) {
    if (cache.size >= MAX_KEYS) {
      for (const [k, v] of cache) if (now > v.expires) cache.delete(k);
    }
    cache.set(key, { count: 1, expires: now + windowMs });
    return { success: true };
  }

  if (entry.count >= max) return { success: false };

  entry.count += 1;
  return { success: true };
}

export function resetRateLimit(key: string) {
  cache.delete(key);
}

/** Adresse du visiteur, telle que transmise par l'hébergeur. */
export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0].trim() || headers.get("x-real-ip") || "inconnue";
}
