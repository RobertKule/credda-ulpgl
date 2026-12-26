import type { MediaItem } from "@/lib/mediatheque/types";

export interface ContactFile {
  url: string;
  fileType: string;
  /** Largeur / hauteur réelles, lues dans l'en-tête du fichier. Absent si la lecture a échoué. */
  ratio?: number;
}

/** Un média tel que la planche-contact le montre : proportions et textes déjà prêts. */
export interface ContactItem extends Omit<MediaItem, "files"> {
  files: ContactFile[];
  /** Image fixe d'une vidéo, ou première photo d'une série. */
  poster: string | null;
  posterRatio?: number;
  dateLabel: string;
}

/** Proportions d'une vue dont on ignore la taille : celles d'un négatif 24 × 36. */
export const DEFAULT_RATIO = 3 / 2;

/** Vue entourée au crayon. `place` distingue la planche du haut de la bande plus bas. */
export interface Chosen {
  id: string;
  file: number;
  place: "sheet" | "strip";
}

/** Coupe un long titre « Sujet : précision » pour lui donner deux niveaux de lecture. */
export function splitTitle(title: string): [string, string | null] {
  const at = title.search(/\s?:\s/);
  if (at < 20) return [title, null];
  const rest = title.slice(at).replace(/^\s?:\s*/, "");
  return [title.slice(0, at), rest.charAt(0).toUpperCase() + rest.slice(1)];
}

const CATEGORY_KEYS: Record<string, string> = {
  "Conférence": "conference",
  "Descente Terrain Clinique": "field",
  "Recherche": "research",
  "Laboratoire KuleLab": "lab",
  "Formation": "training",
  "Événement Institutionnel": "event",
  "General": "other",
};

/** Nom d'une catégorie dans la langue de la page ; une catégorie inconnue garde son nom d'origine. */
export function categoryLabel(category: string, t: (key: string) => string): string {
  const key = CATEGORY_KEYS[category];
  return key ? t(`categories.${key}`) : category;
}
