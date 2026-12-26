import { describe, it, expect } from "vitest";
import { isFrenchCopy, missingParts, publicationBlocker, readTexts, type ArticleTexts } from "@/lib/article-translations";

const complet = (): ArticleTexts => ({
  fr: { title: "Titre", excerpt: "Accroche", content: "Texte" },
  en: { title: "Title", excerpt: "Summary", content: "Text" },
  sw: { title: "Kichwa", excerpt: "Muhtasari", content: "Maandishi" },
});

describe("règle de publication en trois langues", () => {
  it("laisse publier quand les trois langues sont remplies", () => {
    expect(publicationBlocker(complet())).toBeNull();
  });

  it("refuse et nomme la langue et la partie qui manquent", () => {
    const t = complet();
    t.sw = { title: "Kichwa", excerpt: " ", content: "" };
    expect(publicationBlocker(t)).toContain("Kiswahili (l'accroche, le texte)");
    expect(publicationBlocker(t)).not.toContain("English");
  });

  it("refuse le français recopié à la place d'une traduction", () => {
    const t = complet();
    t.en.content = "Texte\r\n";
    expect(missingParts(t, "en")).toEqual(["content"]);
  });

  it("accepte un titre identique quand le texte est traduit", () => {
    const t = complet();
    t.en.title = "Titre";
    expect(publicationBlocker(t)).toBeNull();
  });

  it("ne demande pas ce que le français n'a pas", () => {
    const t = complet();
    for (const l of ["fr", "en", "sw"] as const) Object.assign(t[l], { excerpt: "", content: "" });
    expect(publicationBlocker(t)).toBeNull();
  });

  it("montre vide une ancienne copie du français, et garde un brouillon partiel", () => {
    const fr = { language: "fr", title: "Titre", excerpt: "A", content: "Texte" };
    const r = readTexts([fr, { ...fr, language: "en" }, { language: "sw", title: "Kichwa", excerpt: "", content: "" }]);
    expect(r.en).toEqual({ title: "", excerpt: "", content: "" });
    expect(r.sw.title).toBe("Kichwa");
    expect(isFrenchCopy({ ...fr }, fr)).toBe(true);
  });
});
