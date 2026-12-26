/**
 * Mise en page d'un article, à placer APRÈS rehype-safe-html : ce module ne
 * fait que réorganiser et classer ce que le filtre a déjà accepté. Il n'ajoute
 * ni adresse, ni attribut venu du texte.
 *
 * Les articles sont de qualité inégale : titre répété en tête, niveaux de titre
 * sautés, gras utilisé comme titre, chiffres clés rangés dans un tableau.
 */
export interface Noeud {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Noeud[];
}

export interface Entree {
  id: string;
  texte: string;
  niveau: number;
}

export type Classes = Record<
  "lettrine" | "intertitre" | "planche" | "citation" | "citationLongue" | "encadre" | "note" | "chiffres" | "reperes" | "fiche",
  string
>;

const TITRE = /^h[1-6]$/;
const PICTO = /^(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|[\u200D\uFE0F\s])+/u;

export function texte(n: Noeud): string {
  if (n.type === "text") return n.value ?? "";
  return (n.children ?? []).map(texte).join("");
}

const est = (n: Noeud | undefined, ...noms: string[]) => !!n?.tagName && noms.includes(n.tagName);
const estTitre = (n: Noeud | undefined) => !!n?.tagName && TITRE.test(n.tagName);
const estVide = (n: Noeud) => n.type === "text" && !(n.value ?? "").trim();
const utiles = (n: Noeud) => (n.children ?? []).filter((c) => !estVide(c));
const contient = (n: Noeud, ...noms: string[]): boolean => (n.children ?? []).some((c) => est(c, ...noms) || contient(c, ...noms));
const tous = (n: Noeud, nom: string): Noeud[] => (n.children ?? []).flatMap((c) => (est(c, nom) ? [c] : tous(c, nom)));
const classer = (n: Noeud, classe: string) => {
  n.properties = { ...n.properties, className: [classe] };
};
const element = (tagName: string, children: Noeud[], classe?: string): Noeud => ({
  type: "element",
  tagName,
  properties: classe ? { className: [classe] } : {},
  children,
});

const mots = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

/** Le titre de la page, ou une partie de celui-ci, écrit une seconde fois dans le texte. */
function repeteLeTitre(intertitre: string, titre: string): boolean {
  const a = mots(intertitre);
  const b = new Set(mots(titre));
  if (!a.length || !b.size) return false;
  return a.filter((m) => b.has(m)).length / a.length >= 0.8;
}

function retirerPicto(n: Noeud) {
  let premier: Noeud | undefined = n;
  while (premier && premier.type !== "text") premier = premier.children?.find((c) => !estVide(c));
  if (!premier?.value) return;
  const reste = premier.value.replace(PICTO, "");
  // Un titre fait seulement de pictogrammes reste tel quel.
  if (reste.trim() || texte(n).replace(PICTO, "").trim()) premier.value = reste;
}

/** Les auteurs passent à la ligne pour séparer (« Date : … », nom puis fonction) : Markdown l'efface, on le garde. */
function garderLesLignes(n: Noeud, dansParagraphe = false) {
  const ici = dansParagraphe || est(n, "p");
  n.children = n.children?.flatMap((c, i, tab): Noeud[] => {
    if (c.type !== "text") {
      garderLesLignes(c, ici);
      return [c];
    }
    if (!ici || !c.value?.includes("\n")) return [c];
    // Le retour qui suit un <br> n'en ajoute pas un second.
    const valeur = est(tab[i - 1], "br") ? c.value.replace(/^\s*\n/, "") : c.value;
    return valeur.split(/\s*\n\s*/).flatMap((ligne, j) => (j ? [element("br", []), { ...c, value: ligne }] : [{ ...c, value: ligne }]));
  });
}

/** Espaces insécables de la ponctuation française : pas de « » » seul en début de ligne. */
function insecables(n: Noeud) {
  if (n.type === "text" && n.value) {
    n.value = n.value.replace(/« /g, "«\u00A0").replace(/ (?=[»:;?!%](?!\/))/g, "\u00A0");
  } else if (!est(n, "code", "pre")) n.children?.forEach(insecables);
}

function classerCitation(n: Noeud, c: Classes): Noeud[] {
  const blocs = utiles(n);
  const contenu = texte(n).trim();
  // Une adresse mise en citation est un lien, pas une citation.
  const liens = tous(n, "a");
  if (liens.length === 1 && texte(liens[0]).trim() === contenu) return blocs;

  if (/^(photo|source|cr[ée]dit)/i.test(contenu) && contenu.length < 220) {
    classer(n, c.note);
    n.tagName = "div";
    return [n];
  }
  const seul = blocs.length === 1 && est(blocs[0], "p") ? utiles(blocs[0]) : null;
  const introduit = !!seul && est(seul[0], "strong", "b") && seul.length > 1;
  if (!seul || introduit) {
    for (const b of blocs) {
      if (!estTitre(b)) continue;
      retirerPicto(b);
      b.tagName = "p";
      classer(b, c.intertitre);
    }
    n.tagName = "div";
    classer(n, c.encadre);
    return [n];
  }
  classer(n, contenu.length > 220 ? c.citationLongue : c.citation);
  return [n];
}

function classerTableau(table: Noeud, c: Classes): Noeud {
  const tete = tous(table, "thead")[0];
  const entetes = tete ? tous(tete, "th") : [];
  const lignes = tous(table, "tbody").flatMap((b) => tous(b, "tr"));
  const noms = entetes.map((e) => texte(e).trim());

  // En-tête laissé vide : la première colonne porte les intitulés.
  if (tete && noms.every((s) => !s)) {
    table.children = (table.children ?? []).filter((x) => x !== tete);
    for (const l of lignes) {
      const premiere = utiles(l)[0];
      if (premiere) {
        premiere.tagName = "th";
        premiere.properties = { scope: "row" };
      }
    }
    classer(table, c.fiche);
    return table;
  }
  // Une seule ligne sous des en-têtes courts : ce sont des repères, pas un tableau.
  const cellules = lignes.length === 1 ? tous(lignes[0], "td") : [];
  if (cellules.length >= 2 && cellules.length <= 5 && cellules.length === noms.length && noms.every((s) => s && s.length <= 24)) {
    const paires = entetes.map((e, i) => element("div", [element("dt", e.children ?? []), element("dd", cellules[i].children ?? [])]));
    return element("dl", paires, noms.every((s) => /\d/.test(s)) ? c.chiffres : c.reperes);
  }
  return table;
}

export function miseEnPage({ titre, classes: c }: { titre: string; classes: Classes }) {
  return (racine: Noeud) => {
    garderLesLignes(racine);
    insecables(racine);
    let blocs = utiles(racine).filter((n) => !(est(n, "p") && !texte(n).trim() && !contient(n, "img", "input")));

    // Titres répétés en ouverture.
    while (estTitre(blocs[0]) && !contient(blocs[0], "img", "a") && repeteLeTitre(texte(blocs[0]), titre)) blocs.shift();

    blocs = blocs.flatMap((n): Noeud[] => {
      if (est(n, "blockquote")) return classerCitation(n, c);
      if (est(n, "table")) return [classerTableau(n, c)];
      if (estTitre(n)) {
        // « Contact : … » suivi de tirets devient un titre par accident.
        if (texte(n).trim().includes("\n") || texte(n).length > 200) return [{ ...n, tagName: "p", properties: {} }];
        retirerPicto(n);
        return [n];
      }
      if (est(n, "p")) {
        const enfants = utiles(n);
        if (enfants.length && enfants.every((e) => est(e, "img"))) return enfants.map((e) => element("figure", [e]));
        if (enfants.length === 1 && est(enfants[0], "strong", "b") && !contient(n, "a", "br") && texte(n).trim().length <= 110) {
          classer(n, c.intertitre);
        }
      }
      return [n];
    });

    // Sans aucun titre, les paragraphes tout en gras en tiennent lieu.
    if (!blocs.some(estTitre)) {
      const gras = blocs.filter((n) => (n.properties?.className as string[] | undefined)?.[0] === c.intertitre);
      if (gras.length >= 3) {
        for (const g of gras) {
          g.tagName = "h2";
          g.properties = {};
          g.children = utiles(g)[0].children;
        }
      }
    }

    // Le h1 est le titre de la page : le texte commence à h2, sans niveau sauté.
    const ouverts: number[] = [];
    for (const n of blocs.filter(estTitre)) {
      const origine = Number(n.tagName![1]);
      while (ouverts.length && ouverts[ouverts.length - 1] >= origine) ouverts.pop();
      ouverts.push(origine);
      n.tagName = `h${Math.min(ouverts.length + 1, 6)}`;
    }

    // Un filet juste avant un titre, au début ou à la fin ne sépare rien.
    blocs = blocs.filter((n, i) => !est(n, "hr") || (i > 0 && i < blocs.length - 1 && !estTitre(blocs[i + 1])));

    // Photos qui se suivent : une planche.
    const sortie: Noeud[] = [];
    for (const n of blocs) {
      const dernier = sortie[sortie.length - 1];
      if (est(n, "figure") && dernier && est(dernier, "figure")) {
        sortie[sortie.length - 1] = element("div", [dernier, n], c.planche);
      } else if (est(n, "figure") && (dernier?.properties?.className as string[] | undefined)?.[0] === c.planche) {
        dernier!.children!.push(n);
      } else sortie.push(n);
    }

    const debut = sortie[0];
    if (est(debut, "p") && !debut.properties?.className && texte(debut).length > 240 && /^\p{L}/u.test(texte(debut).trim())) {
      classer(debut, c.lettrine);
    }
    racine.children = sortie;
  };
}

/** À placer après rehype-slug : relève les titres pour le sommaire. */
export function releverSommaire(entrees: Entree[]) {
  return (racine: Noeud) => {
    for (const n of racine.children ?? []) {
      if (!est(n, "h2", "h3") || !n.properties?.id) continue;
      entrees.push({ id: String(n.properties.id), texte: texte(n).trim().replace(/\s*:$/, ""), niveau: Number(n.tagName![1]) });
    }
  };
}

/** Les grands titres suffisent ; sinon on descend d'un niveau. Rien en dessous de trois entrées. */
export function choisirEntrees(entrees: Entree[]): Entree[] {
  const grands = entrees.filter((e) => e.niveau === 2);
  const retenus = grands.length >= 3 ? grands : entrees;
  return retenus.length >= 3 ? retenus : [];
}
