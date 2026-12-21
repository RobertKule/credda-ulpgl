// lib/compress-image-client.ts
// Compression d'image dans le navigateur, AVANT l'envoi vers le serveur.
// Redimensionne (côté le plus long <= maxSize) et réencode en WebP.
// Ne dégrade jamais : si le résultat n'est pas plus léger, le fichier d'origine est renvoyé.

const SKIP_TYPES = new Set(["image/gif", "image/svg+xml"]);

interface CompressOptions {
  /** Côté le plus long, en pixels. */
  maxSize?: number;
  /** Qualité WebP, 0 à 1. */
  quality?: number;
  /** En dessous de cette taille (octets), on ne touche à rien. */
  skipBelowBytes?: number;
}

export async function compressImage(
  file: File,
  { maxSize = 1920, quality = 0.82, skipBelowBytes = 300 * 1024 }: CompressOptions = {}
): Promise<File> {
  if (typeof window === "undefined") return file;
  if (!file.type.startsWith("image/") || SKIP_TYPES.has(file.type)) return file;
  if (file.size <= skipBelowBytes) return file;

  try {
    // imageOrientation: "from-image" applique l'orientation EXIF (photos de téléphone).
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality)
    );
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
    return new File([blob], `${baseName}.webp`, { type: "image/webp", lastModified: Date.now() });
  } catch {
    // Format non décodable par le navigateur : on envoie l'original, le serveur s'en charge.
    return file;
  }
}
