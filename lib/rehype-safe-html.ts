/**
 * Filtre du HTML écrit dans les articles, à placer APRÈS rehype-raw.
 *
 * Liste blanche : seules la mise en forme et la structure passent. Tout le
 * reste (script, iframe, formulaire, style, svg, gestionnaires d'événements)
 * est retiré. Les adresses (href, src) sont ensuite vérifiées par react-markdown.
 */
interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const TAGS = new Set(
  ("h1 h2 h3 h4 h5 h6 p a ul ol li blockquote strong b em i u s del ins mark small sub sup code pre kbd br hr img " +
    "table thead tbody tfoot tr th td caption colgroup col div span section figure figcaption dl dt dd abbr cite q " +
    "details summary input").split(" ")
);

/** Éléments dont le contenu lui-même doit disparaître. */
const DROP_CONTENT = new Set(
  "script style iframe object embed template noscript svg math form textarea select button title head link meta base".split(" ")
);

const GLOBAL_ATTRS = new Set(["id", "title", "lang", "dir", "className", "ariaLabel", "ariaHidden", "ariaDescribedBy"]);
const TAG_ATTRS: Record<string, string[]> = {
  a: ["href", "dataFootnoteRef", "dataFootnoteBackref"],
  img: ["src", "alt", "width", "height"],
  th: ["align", "colSpan", "rowSpan", "scope"],
  td: ["align", "colSpan", "rowSpan"],
  ol: ["start"],
  section: ["dataFootnotes"],
  details: ["open"],
  input: ["type", "checked", "disabled"],
};

function clean(children: HastNode[]): HastNode[] {
  return children.flatMap((node): HastNode[] => {
    if (node.type === "text") return [node];
    if (node.type !== "element" || !node.tagName) return [];
    if (DROP_CONTENT.has(node.tagName)) return [];
    const inner = clean(node.children ?? []);
    // Balise inconnue : on garde son texte, pas la balise.
    if (!TAGS.has(node.tagName)) return inner;
    const props = node.properties ?? {};
    // Seules les cases à cocher des listes de tâches Markdown sont légitimes.
    if (node.tagName === "input" && props.type !== "checkbox") return [];
    const allowed = TAG_ATTRS[node.tagName] ?? [];
    const properties = Object.fromEntries(
      Object.entries(props).filter(([name]) => GLOBAL_ATTRS.has(name) || allowed.includes(name))
    );
    return [{ ...node, properties, children: inner }];
  });
}

export default function rehypeSafeHtml() {
  return (tree: HastNode) => {
    tree.children = clean(tree.children ?? []);
  };
}
