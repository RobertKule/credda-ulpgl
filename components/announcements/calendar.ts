/**
 * Calcul des dates des annonces. Aucune dépendance au navigateur.
 *
 * Tous les jours sont lus dans le fuseau du centre (Goma), à partir de l'heure
 * envoyée par le serveur ; les noms de mois viennent eux aussi du serveur. Le
 * premier rendu du navigateur est donc toujours identique au HTML reçu.
 */
const TZ = "Africa/Lubumbashi";
const DAY = 86_400_000;

export interface AnnouncementItem {
  id: string;
  priority: string;
  title: string | null;
  content: string;
  createdAt: string;
  expiresAt: string | null;
  isActive: boolean;
}

export type State = "live" | "permanent" | "ended";
export type Level = "INFO" | "WARNING" | "CRITICAL";
/** Ce que représente la grande date : une date écrite dans le texte, la fin de l'annonce, ou sa publication. */
export type FocusKind = "cited" | "until" | "published";

export interface DatedAnnouncement {
  id: string;
  level: Level;
  title: string | null;
  long: boolean;
  state: State;
  /** Numéros de jour absolus. */
  focus: number;
  published: number;
  expiry: number | null;
  kind: FocusKind;
  /** Jours entre aujourd'hui et la grande date (négatif si passée). */
  left: number;
}

export interface CalendarNames {
  locale: string;
  months: string[];
}

const partsFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "numeric", day: "numeric" });

/** Numéro de jour absolu d'un instant, vu de Goma : permet de compter des jours entiers. */
export function dayOf(iso: string): number {
  const p = partsFmt.formatToParts(new Date(iso));
  const get = (type: string) => Number(p.find((x) => x.type === type)?.value);
  return dayNumber(get("year"), get("month"), get("day"));
}

export const dayNumber = (y: number, m: number, d: number) => Math.round(Date.UTC(y, m - 1, d) / DAY);

export function dateParts(day: number) {
  const x = new Date(day * DAY);
  return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() };
}

export const isoDay = (day: number) => new Date(day * DAY).toISOString().slice(0, 10);

const monthNames = (locale: string) => {
  const f = new Intl.DateTimeFormat(locale, { timeZone: "UTC", month: "long" });
  return Array.from({ length: 12 }, (_, i) => f.format(new Date(Date.UTC(2024, i, 1))));
};

/** À appeler côté serveur seulement. */
export const calendarNames = (locale: string): CalendarNames => ({ locale, months: monthNames(locale) });

export function formatDay(day: number, { locale, months }: CalendarNames): string {
  const { y, m, d } = dateParts(day);
  return `${d === 1 && locale === "fr" ? "1er" : d} ${months[m - 1]} ${y}`;
}

const MONTH_INDEX = new Map(["fr", "en", "sw"].flatMap((l) => monthNames(l).map((name, i) => [name.toLowerCase(), i + 1] as const)));
const MONTH_RE = [...MONTH_INDEX.keys()].join("|");
const DAY_FIRST = new RegExp(`(?<!\\d)(\\d{1,2})(?:er|st|nd|rd|th)?\\s+(${MONTH_RE})\\s+(\\d{4})(?!\\d)`, "giu");
const MONTH_FIRST = new RegExp(`(?<!\\p{L})(${MONTH_RE})\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})(?!\\d)`, "giu");

/** Dates complètes (jour, mois, année) écrites en toutes lettres dans le texte. */
export function citedDays(text: string): number[] {
  const out: number[] = [];
  const add = (d: string, month: string, y: string) => {
    const m = MONTH_INDEX.get(month.toLowerCase())!;
    const n = dayNumber(Number(y), m, Number(d));
    const back = dateParts(n);
    if (back.m === m && back.d === Number(d)) out.push(n);
  };
  for (const [, d, m, y] of text.matchAll(DAY_FIRST)) add(d, m, y);
  for (const [, m, d, y] of text.matchAll(MONTH_FIRST)) add(d, m, y);
  return out;
}

/**
 * `expiresAt` est la date où l'annonce cesse d'être affichée, pas forcément la
 * date limite pour le lecteur : un appel peut demander les résumés pour le
 * 31 janvier et rester en ligne jusqu'au 28 février. La grande date est donc la
 * prochaine date écrite dans le texte ; à défaut, la fin de l'annonce.
 */
export function dateAnnouncements(items: AnnouncementItem[], today: number): DatedAnnouncement[] {
  const out = items.map<DatedAnnouncement>((a) => {
    const published = dayOf(a.createdAt);
    const expiry = a.expiresAt ? dayOf(a.expiresAt) : null;
    const over = expiry !== null && expiry < today;
    const state: State = !a.isActive || over ? "ended" : expiry !== null ? "live" : "permanent";
    const cited =
      state === "ended"
        ? undefined
        : citedDays(`${a.title ?? ""}\n${a.content}`)
            .filter((d) => d >= today && (expiry === null || d <= expiry))
            .sort((x, y) => x - y)[0];
    // Archivée avant sa date de fin : cette date n'a plus de sens pour le lecteur.
    const end = state === "ended" && !over ? null : expiry;
    const focus = cited ?? end ?? published;
    const level = (a.priority || "INFO").toUpperCase();
    return {
      id: a.id,
      level: level === "CRITICAL" || level === "WARNING" ? level : "INFO",
      title: a.title,
      long: a.content.length > 280 || a.content.split("\n").length > 5,
      state: state === "permanent" && cited !== undefined ? "live" : state,
      focus,
      published,
      expiry: end,
      kind: cited !== undefined ? "cited" : end !== null ? "until" : "published",
      left: focus - today,
    };
  });

  // Ce qui approche d'abord, puis les annonces sans date, enfin le passé, du plus récent au plus ancien.
  const rank = { live: 0, permanent: 1, ended: 2 };
  return out.sort((a, b) => rank[a.state] - rank[b.state] || (a.state === "live" ? a.focus - b.focus : b.focus - a.focus) || b.published - a.published);
}
