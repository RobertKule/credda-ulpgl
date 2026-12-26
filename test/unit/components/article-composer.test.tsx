import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { composerArticle } from "@/components/lecture/composer";

const html = (contenu: string, titre = "Titre de la page") => renderToString(composerArticle(contenu, titre).corps);

describe("Mise en page des articles", () => {
  it.each([
    "<script>alert(1)</script>",
    '<iframe srcdoc="<script>parent.alert(1)</script>"></iframe>',
    "<svg><script>alert(1)</script></svg>",
    "<math><mtext><style><img src=x onerror=alert(1)></style></mtext></math>",
    '<form action="https://pirate.test"><input name="mdp"></form>',
    '<object data="javascript:alert(1)"></object>',
    '<a href="javascript:alert(1)">x</a>',
    "<blockquote><a href='javascript:alert(1)' onclick='alert(1)'>x</a></blockquote>",
    '<img src="javascript:alert(1)" onerror="alert(1)">',
    '<div style="position:fixed;inset:0" onclick="alert(1)">x</div>',
    '<noscript><p title="</noscript><script>alert(1)</script>"></noscript>',
  ])("neutralise %s", (attaque) => {
    expect(html(attaque)).not.toMatch(/<script|<iframe|srcdoc|<svg|<math|<style|<form|<object|javascript:|onclick|onerror|style="position/i);
  });

  it("garde tableaux, citations, notes et mise en forme", () => {
    expect(html("| A | B |\n|---|---|\n| 1 | 2 |\n| 3 | 4 |")).toMatch(/<table.*<td>4<\/td>/s);
    expect(html("> citation")).toContain("<blockquote");
    expect(html("Texte[^1]\n\n[^1]: Source")).toMatch(/footnotes.*Source/s);
    expect(html("H<sub>2</sub>O <u>souligné</u>")).toContain("H<sub>2</sub>O <u>souligné</u>");
  });

  it("commence à h2, sans niveau sauté, sans répéter le titre", () => {
    const rendu = html("# Titre de la page\n\n# Un\n\n### Deux\n\n### Trois\n\n# Quatre", "Titre de la page");
    expect([...rendu.matchAll(/<h(\d)/g)].map((m) => m[1]).join("")).toBe("2332");
  });

  it("propose un sommaire à partir de trois titres", () => {
    expect(composerArticle("## A\n\n## B", "T").sommaire).toHaveLength(0);
    expect(composerArticle("## A\n\n## B\n\n## C", "T").sommaire.map((e) => e.id)).toEqual(["a", "b", "c"]);
  });
});
