/** Le catalogue : types et recherche, communs au serveur et au navigateur. */

export interface LibraryDoc {
  id: string;
  title: string;
  excerpt: string;
  image: string | null;
  /** Un PDF accompagne le texte. */
  pdf: boolean;
  category: string;
  categoryKey: string;
  year: string;
  month: string;
  day: string;
  /** Date complète, déjà écrite dans la langue de la page. */
  date: string;
  iso: string;
  minutes: number | null;
}

export interface LibraryPerson {
  id: string;
  slug: string;
  name: string;
  role: string;
}

export interface LibraryPdf {
  id: string;
  title: string;
  authors: string;
  year: string;
  url: string;
}

export interface LibraryQuery {
  q: string;
  category: string;
  year: string;
}

/** Sans accent ni majuscule, un signe pour un signe : les positions restent celles du texte. */
export function fold(text: string): string {
  let out = "";
  for (const unit of text.normalize("NFC").split("")) {
    if (unit === "’") out += "'";
    else out += unit.normalize("NFD")[0].toLowerCase()[0] ?? unit;
  }
  return out;
}

export const keyOf = (text: string) => fold(text.trim()).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const wordsOf = (q: string) => fold(q).split(/\s+/).filter(Boolean);

/** Tous les mots cherchés doivent se trouver dans l'un des textes. */
export function matches(words: string[], fields: string[]): boolean {
  if (words.length === 0) return true;
  const haystack = fold(fields.join(" \n "));
  return words.every((w) => haystack.includes(w));
}

const docFields = (d: LibraryDoc) => [d.title, d.excerpt, d.category, d.date];

export function filterDocs(docs: LibraryDoc[], { q, category, year }: LibraryQuery): LibraryDoc[] {
  const words = wordsOf(q);
  return docs.filter(
    (d) => (!category || d.categoryKey === category) && (!year || d.year === year) && matches(words, docFields(d))
  );
}

export interface Option {
  value: string;
  label: string;
  count: number;
}

export function categoriesOf(docs: LibraryDoc[]): Option[] {
  const found = new Map<string, Option>();
  for (const d of docs) {
    if (!d.categoryKey) continue;
    const known = found.get(d.categoryKey);
    if (known) known.count++;
    else found.set(d.categoryKey, { value: d.categoryKey, label: d.category, count: 1 });
  }
  return [...found.values()].sort((a, b) => a.label.localeCompare(b.label));
}

export function yearsOf(docs: LibraryDoc[]): Option[] {
  const found = new Map<string, number>();
  for (const d of docs) found.set(d.year, (found.get(d.year) ?? 0) + 1);
  return [...found].map(([value, count]) => ({ value, label: value, count })).sort((a, b) => b.value.localeCompare(a.value));
}

/** Les sujets du fonds, tirés des catégories (« Justice climatique & Réseaux » en donne deux). */
export function subjectsOf(docs: LibraryDoc[]): Option[] {
  const found = new Map<string, Option>();
  for (const d of docs) {
    for (const part of d.category.split(/\s*[&/]\s*/)) {
      const value = keyOf(part);
      if (!value || found.has(value)) continue;
      const label = part.trim();
      found.set(value, { value, label, count: filterDocs(docs, { q: label, category: "", year: "" }).length });
    }
  }
  return [...found.values()].sort((a, b) => a.value.localeCompare(b.value));
}

export const frequentSubjects = (docs: LibraryDoc[], max: number) =>
  subjectsOf(docs).sort((a, b) => b.count - a.count).slice(0, max);

/** Découpe un texte en morceaux, trouvés ou non, pour les surligner. */
export function highlight(text: string, words: string[]): { text: string; hit: boolean }[] {
  const clean = text.normalize("NFC");
  const flat = fold(clean);
  const mask = new Array<boolean>(clean.length).fill(false);
  for (const w of words) {
    for (let i = flat.indexOf(w); i >= 0; i = flat.indexOf(w, i + w.length)) mask.fill(true, i, i + w.length);
  }
  const parts: { text: string; hit: boolean }[] = [];
  for (let i = 0; i < clean.length; i++) {
    const last = parts[parts.length - 1];
    if (last && last.hit === mask[i]) last.text += clean[i];
    else parts.push({ text: clean[i], hit: mask[i] });
  }
  return parts;
}
