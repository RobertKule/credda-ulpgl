/**
 * Aperçus des médias vidéo, et liens publics vers une galerie.
 *
 * Avant, un média vidéo était affiché comme un simple aplat de couleur avec
 * une icône : aucun aperçu réel. Et `getThumbnailUrl` ne savait traiter que
 * YouTube, renvoyant l'URL brute pour tout le reste — donc un fichier .mp4
 * passé à next/image, qui ne peut rien en faire.
 *
 * Ce module couvre les trois cas sans dépendre d'un seul fournisseur.
 */

const YOUTUBE_RE =
  /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|shorts\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/i;
const VIMEO_RE = /vimeo\.com\/(?:video\/)?(\d+)/i;
const DIRECT_VIDEO_RE = /\.(mp4|webm|ogg|ogv|mov|m4v)(\?.*)?$/i;
const IMAGE_RE = /\.(jpe?g|png|webp|avif|gif|svg)(\?.*)?$/i;

export function getYouTubeId(url?: string | null): string | null {
  if (!url) return null;
  return url.match(YOUTUBE_RE)?.[1] ?? null;
}

export function getVimeoId(url?: string | null): string | null {
  if (!url) return null;
  return url.match(VIMEO_RE)?.[1] ?? null;
}

export function isDirectVideoFile(url?: string | null): boolean {
  return !!url && DIRECT_VIDEO_RE.test(url);
}

export function isImageUrl(url?: string | null): boolean {
  return !!url && IMAGE_RE.test(url);
}

export type MediaPreviewSource =
  /** Une image fixe : vignette fournie, ou miniature YouTube. */
  | { kind: "image"; src: string; fallbacks: string[] }
  /** Le fichier vidéo lui-même, positionné sur une image de début. */
  | { kind: "video"; src: string }
  /** Aucune source exploitable : le composant affiche un repli graphique. */
  | { kind: "none" };

/** Instant, en secondes, de l'image extraite d'un fichier vidéo. */
export const PREVIEW_TIME_SECONDS = 1.5;

export function getVideoPreviewSource(input: {
  url?: string | null;
  thumbnailUrl?: string | null;
  coverImageUrl?: string | null;
}): MediaPreviewSource {
  const { url, thumbnailUrl, coverImageUrl } = input;

  // 1. Une couverture explicite prime toujours : c'est un choix éditorial.
  const explicit = [coverImageUrl, thumbnailUrl].find((c) => isImageUrl(c));
  if (explicit) return { kind: "image", src: explicit, fallbacks: [] };

  // 2. YouTube expose des miniatures statiques. maxres n'existe pas pour
  //    toutes les vidéos, d'où la chaîne de replis.
  const yt = getYouTubeId(url) || getYouTubeId(thumbnailUrl) || getYouTubeId(coverImageUrl);
  if (yt) {
    // hqdefault existe pour toutes les videos ; maxresdefault manque souvent
    // et renvoyait un 404 bruyant dans la console avant le repli.
    return {
      kind: "image",
      src: `https://img.youtube.com/vi/${yt}/hqdefault.jpg`,
      fallbacks: [`https://img.youtube.com/vi/${yt}/mqdefault.jpg`],
    };
  }

  // 3. Fichier vidéo servi directement : le navigateur sait afficher l'image
  //    située à l'instant demandé, sans aucun traitement côté serveur et sans
  //    créer de fichier.
  const direct = [url, thumbnailUrl, coverImageUrl].find((c) => isDirectVideoFile(c));
  if (direct) return { kind: "video", src: `${direct}#t=${PREVIEW_TIME_SECONDS}` };

  // 4. Vimeo sans vignette fournie : la miniature demande un appel à leur API,
  //    donc une clé. On rend un repli graphique plutôt qu'un bloc vide.
  return { kind: "none" };
}

/** URL publique et directe d'un média de la galerie. */
export function mediaPath(locale: string, id: string | number): string {
  return `/${locale}/media-center?media=${encodeURIComponent(String(id))}`;
}
