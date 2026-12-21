// lib/reading-time.ts
// Temps de lecture estimé à partir du contenu Markdown réel de la publication.

const WORDS_PER_MINUTE = 200;

/** Retire la syntaxe Markdown/HTML pour ne compter que le texte réellement lu. */
function toPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ") // blocs de code
    .replace(/<[^>]+>/g, " ") // balises HTML
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // images (l'URL n'est pas lue)
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // liens : on garde le texte, pas l'URL
    .replace(/https?:\/\/\S+/g, " ") // URLs nues
    .replace(/[#>*_`~|-]+/g, " ") // symboles Markdown
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(markdown: string): number {
  const text = toPlainText(markdown || "");
  return text ? text.split(" ").length : 0;
}

/** Minutes de lecture, 1 au minimum. */
export function getReadingTime(markdown: string): number {
  return Math.max(1, Math.round(countWords(markdown) / WORDS_PER_MINUTE));
}
