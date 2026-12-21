// lib/optimize-image-server.ts
// Filet de sécurité côté serveur : même si un fichier lourd arrive (autre navigateur,
// échec de la compression client), il est redimensionné et converti en WebP avant stockage.

const SKIP_TYPES = new Set(["image/gif", "image/svg+xml"]);

export interface OptimizedImage {
  buffer: Buffer;
  mimeType: string;
  fileName: string;
}

export async function optimizeImageBuffer(
  input: Buffer,
  fileName: string,
  mimeType: string,
  { maxSize = 1920, quality = 80, skipBelowBytes = 300 * 1024 } = {}
): Promise<OptimizedImage> {
  const original = { buffer: input, mimeType, fileName };
  if (!mimeType.startsWith("image/") || SKIP_TYPES.has(mimeType)) return original;
  if (input.length <= skipBelowBytes) return original;

  try {
    const sharp = (await import("sharp")).default;
    const output = await sharp(input)
      .rotate() // applique l'orientation EXIF
      .resize({ width: maxSize, height: maxSize, fit: "inside", withoutEnlargement: true })
      .webp({ quality })
      .toBuffer();

    if (output.length >= input.length) return original;
    return {
      buffer: output,
      mimeType: "image/webp",
      fileName: fileName.replace(/\.[^.]+$/, "") + ".webp",
    };
  } catch (err) {
    console.warn("[optimizeImageBuffer] compression ignorée :", err);
    return original;
  }
}
