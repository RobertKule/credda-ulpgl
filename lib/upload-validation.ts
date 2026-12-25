/**
 * Contrôle des fichiers envoyés, sur leur contenu réel : le type annoncé par
 * le navigateur et l'extension se falsifient, pas la signature du fichier.
 */
export type UploadKind = "image" | "pdf" | "video";

const MB = 1024 * 1024;
export const MAX_BYTES: Record<UploadKind, number> = { image: 5 * MB, pdf: 5 * MB, video: 5 * MB };

const FORMATS: Record<string, { kind: UploadKind; ext: string }> = {
  "image/jpeg": { kind: "image", ext: "jpg" },
  "image/png": { kind: "image", ext: "png" },
  "image/gif": { kind: "image", ext: "gif" },
  "image/webp": { kind: "image", ext: "webp" },
  "image/avif": { kind: "image", ext: "avif" },
  "application/pdf": { kind: "pdf", ext: "pdf" },
  "video/mp4": { kind: "video", ext: "mp4" },
  "video/quicktime": { kind: "video", ext: "mov" },
  "video/webm": { kind: "video", ext: "webm" },
};

export function detectMime(buffer: Buffer): string | null {
  const ascii = (from: number, to: number) => buffer.toString("latin1", from, to);
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (ascii(0, 8) === "\x89PNG\r\n\x1a\n") return "image/png";
  if (/^GIF8[79]a$/.test(ascii(0, 6))) return "image/gif";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(0, 5) === "%PDF-") return "application/pdf";
  if (ascii(0, 4) === "\x1a\x45\xdf\xa3") return "video/webm";
  if (ascii(4, 8) === "ftyp") {
    const brand = ascii(8, 12);
    if (brand === "avif" || brand === "avis") return "image/avif";
    if (/^(heic|heix|mif1|msf1)$/.test(brand)) return null;
    return brand === "qt  " ? "video/quicktime" : "video/mp4";
  }
  return null;
}

export interface CheckedUpload {
  buffer: Buffer;
  mimeType: string;
  fileName: string;
}

/** Lit et vérifie un fichier de formulaire. Lève une erreur au message affichable. */
export async function readUpload(entry: FormDataEntryValue | null, kinds: UploadKind[]): Promise<CheckedUpload> {
  if (!(entry instanceof File) || entry.size === 0) throw new Error("Aucun fichier sélectionné");
  const largest = Math.max(...kinds.map((k) => MAX_BYTES[k]));
  if (entry.size > largest) throw new Error(`Fichier trop lourd (maximum ${largest / MB} Mo).`);

  const buffer = Buffer.from(await entry.arrayBuffer());
  const mimeType = detectMime(buffer);
  const format = mimeType ? FORMATS[mimeType] : undefined;
  if (!mimeType || !format || !kinds.includes(format.kind)) {
    throw new Error("Format de fichier non accepté.");
  }
  if (entry.size > MAX_BYTES[format.kind]) {
    throw new Error(`Fichier trop lourd (maximum ${MAX_BYTES[format.kind] / MB} Mo).`);
  }
  // L'extension enregistrée suit le contenu réel, jamais le nom reçu.
  const base = entry.name.replace(/\.[^.]*$/, "").slice(0, 80) || "fichier";
  return { buffer, mimeType, fileName: `${base}.${format.ext}` };
}
