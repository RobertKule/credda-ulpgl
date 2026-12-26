import "server-only";
import { unstable_cache } from "next/cache";
import { getYouTubeId } from "@/lib/media-preview";

/**
 * Lecture, côté serveur, de ce que la base ne connaît pas : les proportions des
 * photos et la meilleure miniature de chaque vidéo YouTube.
 *
 * Seul le début du fichier est lu, et une seule fois : le résultat reste en
 * cache, car une photo déposée ne change plus. Un échec n'est pas gardé et la
 * page s'affiche quand même, avec les proportions d'un négatif 24 × 36.
 */

const MAX_BYTES = 512 * 1024;
const ONE_TIMEOUT = 6000;
/** Au-delà, la page n'attend plus ; les lectures finissent et servent au visiteur suivant. */
const PAGE_BUDGET = 2500;

/** Orientation EXIF (1 à 8) d'un segment APP1, 1 par défaut. */
function exifOrientation(b: Buffer, start: number, end: number): number {
  if (b.toString("latin1", start, start + 4) !== "Exif") return 1;
  const tiff = start + 6;
  if (tiff + 8 > end) return 1;
  const le = b.toString("latin1", tiff, tiff + 2) === "II";
  const u16 = (p: number) => (le ? b.readUInt16LE(p) : b.readUInt16BE(p));
  const u32 = (p: number) => (le ? b.readUInt32LE(p) : b.readUInt32BE(p));
  const ifd = tiff + u32(tiff + 4);
  if (ifd + 2 > end) return 1;
  for (let i = 0, n = u16(ifd); i < n; i++) {
    const entry = ifd + 2 + i * 12;
    if (entry + 12 > end) return 1;
    if (u16(entry) === 0x0112) return u16(entry + 8);
  }
  return 1;
}

/** Largeur / hauteur lues dans un début de fichier JPEG, PNG, WebP ou GIF ; null s'il en manque. */
function ratioFromHeader(b: Buffer): number | null {
  if (b.length < 32) return null;
  if (b[0] === 0x89 && b[1] === 0x50) return b.readUInt32BE(16) / b.readUInt32BE(20);
  if (b.toString("latin1", 0, 3) === "GIF") return b.readUInt16LE(6) / b.readUInt16LE(8);
  if (b.toString("latin1", 8, 12) === "WEBP") {
    const kind = b.toString("latin1", 12, 16);
    if (kind === "VP8X") return (b.readUIntLE(24, 3) + 1) / (b.readUIntLE(27, 3) + 1);
    if (kind === "VP8L") {
      const bits = b.readUInt32LE(21);
      return ((bits & 0x3fff) + 1) / (((bits >> 14) & 0x3fff) + 1);
    }
    return (b.readUInt16LE(26) & 0x3fff) / (b.readUInt16LE(28) & 0x3fff);
  }
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  let p = 2;
  let turned = false;
  while (p + 9 < b.length) {
    if (b[p] !== 0xff) return null;
    const marker = b[p + 1];
    if (marker === 0xff) {
      p++;
      continue;
    }
    const size = b.readUInt16BE(p + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      const h = b.readUInt16BE(p + 5);
      const w = b.readUInt16BE(p + 7);
      return turned ? h / w : w / h;
    }
    if (marker === 0xe1 && p + 2 + size <= b.length) turned = turned || exifOrientation(b, p + 4, p + 2 + size) >= 5;
    p += 2 + size;
  }
  return null;
}

const readRatio = unstable_cache(
  async (url: string): Promise<number> => {
    const control = new AbortController();
    const timer = setTimeout(() => control.abort(), ONE_TIMEOUT);
    try {
      const res = await fetch(url, { signal: control.signal, cache: "no-store" });
      if (!res.ok || !res.body) throw new Error(`photo illisible (${res.status})`);
      const reader = res.body.getReader();
      let head = Buffer.alloc(0);
      while (head.length < MAX_BYTES) {
        const { done, value } = await reader.read();
        if (value) head = Buffer.concat([head, value]);
        const ratio = ratioFromHeader(head);
        if (ratio && Number.isFinite(ratio)) return Math.round(ratio * 1000) / 1000;
        if (done) break;
      }
      throw new Error("dimensions introuvables");
    } finally {
      clearTimeout(timer);
      control.abort();
    }
  },
  ["media-ratio-v1"]
);

const readPoster = unstable_cache(
  async (id: string): Promise<string> => {
    const url = `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;
    const res = await fetch(url, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(ONE_TIMEOUT) });
    // La grande miniature n'existe pas pour toutes les vidéos ; hqdefault, si.
    return res.ok ? url : `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
  },
  ["media-poster-v1"],
  { revalidate: 7 * 24 * 3600 }
);

/** Même tâche pour toute une liste, sans retenir la page au-delà du budget. */
async function readAll(keys: string[], read: (key: string) => Promise<number | string>) {
  const found = new Map<string, number | string>();
  const queue = Array.from(new Set(keys));
  const worker = async () => {
    for (let key = queue.shift(); key; key = queue.shift()) {
      try {
        found.set(key, await read(key));
      } catch {
        // Fichier injoignable : la vue garde ses proportions par défaut.
      }
    }
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  await Promise.race([
    Promise.all(Array.from({ length: 10 }, worker)),
    new Promise((resolve) => {
      timer = setTimeout(resolve, PAGE_BUDGET);
    }),
  ]);
  clearTimeout(timer);
  return found;
}

export async function readRatios(urls: string[]): Promise<Map<string, number>> {
  const remote = urls.filter((u) => /^https:\/\/[^/]+\.supabase\.co\//.test(u));
  return (await readAll(remote, readRatio)) as Map<string, number>;
}

export async function readPosters(urls: string[]): Promise<Map<string, string>> {
  const ids = urls.map((u) => getYouTubeId(u)).filter((id): id is string => !!id);
  return (await readAll(ids, readPoster)) as Map<string, string>;
}
