/**
 * Règle de publication : un article n'est publié que lorsque le français,
 * l'anglais et le kiswahili sont tous remplis. Fichier sans dépendance serveur,
 * partagé par le formulaire de l'administration, les actions et les pages.
 */
export const ARTICLE_LANGS = ["fr", "en", "sw"] as const;
export type ArticleLang = (typeof ARTICLE_LANGS)[number];

export const ARTICLE_LANG_LABELS: Record<ArticleLang, string> = {
  fr: "Français",
  en: "English",
  sw: "Kiswahili",
};

export interface ArticleText {
  title: string;
  excerpt: string;
  content: string;
}
export type ArticleTexts = Record<ArticleLang, ArticleText>;
export type ArticlePart = keyof ArticleText;

type Row = { language: string; title?: string | null; content?: string | null; excerpt?: string | null };

const PART_LABELS: Record<ArticlePart, string> = { title: "le titre", excerpt: "l'accroche", content: "le texte" };
const clean = (v?: string | null) => (v ?? "").replace(/\r\n/g, "\n").trim();

/** Le français recopié tel quel dans une autre langue n'est pas une traduction. */
export function isFrenchCopy(text: Partial<Row> | null | undefined, french: Partial<Row> | null | undefined): boolean {
  if (!text || !french) return false;
  return clean(french.content) !== ""
    ? clean(text.content) === clean(french.content)
    : clean(text.title) === clean(french.title) && clean(text.excerpt) === clean(french.excerpt);
}

/** Textes à afficher dans le formulaire : une simple copie du français apparaît vide. */
export function readTexts(rows: Row[]): ArticleTexts {
  const get = (lang: ArticleLang) => rows.find((r) => r.language === lang);
  const french = get("fr");
  const text = (r?: Row): ArticleText => ({ title: r?.title ?? "", excerpt: r?.excerpt ?? "", content: r?.content ?? "" });
  const other = (lang: ArticleLang) => {
    const row = get(lang);
    return clean(french?.content) !== "" && isFrenchCopy(row, french) && clean(row?.title) === clean(french?.title) ? text() : text(row);
  };
  return { fr: text(french), en: other("en"), sw: other("sw") };
}

/** Ce qui manque dans une langue. L'accroche et le texte ne sont demandés que si le français en a. */
export function missingParts(texts: ArticleTexts, lang: ArticleLang): ArticlePart[] {
  const { fr } = texts;
  const text = texts[lang];
  const missing: ArticlePart[] = [];
  if (!clean(text.title)) missing.push("title");
  if (lang === "fr") return missing;
  if (clean(fr.excerpt) && !clean(text.excerpt)) missing.push("excerpt");
  if (clean(fr.content) && (!clean(text.content) || clean(text.content) === clean(fr.content))) missing.push("content");
  return missing;
}

/** Phrase expliquant pourquoi l'article ne peut pas être publié, ou null s'il est prêt. */
export function publicationBlocker(texts: ArticleTexts): string | null {
  const details = ARTICLE_LANGS.flatMap((lang) => {
    const parts = missingParts(texts, lang);
    return parts.length ? [`${ARTICLE_LANG_LABELS[lang]} (${parts.map((p) => PART_LABELS[p]).join(", ")})`] : [];
  });
  return details.length ? `Traductions à compléter avant de publier : ${details.join(" ; ")}.` : null;
}
