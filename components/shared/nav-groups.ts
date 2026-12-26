/** Organisation du menu. Les textes sont dans `Navigation.groups` (fr, en, sw). */
export type GroupId = "institution" | "publications" | "clinic" | "news";

export interface NavGroup {
  id: GroupId;
  /** Page principale du groupe. */
  href: string;
  /** Pages rattachées au groupe, pour signaler l'onglet courant. */
  match: string[];
  links: { id: string; href: string }[];
  image?: string;
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "institution",
    href: "/about",
    match: ["/about", "/team"],
    links: [
      { id: "expertise", href: "/about#expertises" },
      { id: "journey", href: "/about#parcours" },
      { id: "team", href: "/team" },
      { id: "film", href: "/about#film" },
    ],
    image: "/images/hero/seanceCredda.jpg",
  },
  {
    id: "publications",
    href: "/publications",
    match: ["/publications", "/search"],
    links: [
      { id: "search", href: "/search" },
      { id: "fields", href: "/publications#domaines" },
      { id: "authors", href: "/team" },
    ],
  },
  {
    id: "clinic",
    href: "/clinique",
    match: ["/clinique"],
    links: [
      { id: "request", href: "/clinique#demande" },
      { id: "steps", href: "/clinique#etapes" },
      { id: "cde", href: "/about#cde" },
    ],
    image: "/images/hero/surlaClinique.jpg",
  },
  {
    id: "news",
    href: "/announcements",
    match: ["/announcements", "/media-center"],
    links: [
      { id: "media", href: "/media-center" },
      { id: "photos", href: "/media-center#media-gallery" },
      { id: "videos", href: "/media-center#media-videos" },
    ],
    image: "/images/parcours/cours-makoki-2026.webp",
  },
];
