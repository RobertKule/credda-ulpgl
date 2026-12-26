import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import rehypeSafeHtml from "@/lib/rehype-safe-html";
import { choisirEntrees, miseEnPage, releverSommaire, type Classes, type Entree } from "./mise-en-page";
import ImageArticle from "./ImageArticle";
import styles from "./lecture.module.css";

const COMPOSANTS: Components = {
  a: (recu) => {
    const props = { ...recu };
    delete props.node;
    const ailleurs = /^(https?:)?\/\//i.test(props.href ?? "");
    return <a {...props} {...(ailleurs ? { target: "_blank", rel: "noopener noreferrer" } : {})} />;
  },
  img: ({ src, alt, title, width, height }) => <ImageArticle src={src} alt={alt} title={title} width={width} height={height} />,
  table: ({ children, className }) => (
    // Atteignable au clavier : un tableau large défile dans son cadre.
    <div className={styles.defile} tabIndex={0}>
      <table className={className}>{children}</table>
    </div>
  ),
};

/**
 * Texte d'un article, rendu entièrement par le serveur : le navigateur ne
 * télécharge ni l'analyseur Markdown ni le filtre HTML. Le filtre passe avant
 * la mise en page, et les adresses sont vérifiées ensuite par react-markdown.
 */
export function composerArticle(contenu: string, titre: string) {
  const entrees: Entree[] = [];
  const corps = Markdown({
    children: contenu,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeRaw,
      rehypeSafeHtml,
      [miseEnPage, { titre, classes: styles as unknown as Classes }],
      rehypeSlug,
      [releverSommaire, entrees],
    ],
    components: COMPOSANTS,
  });
  return { corps, sommaire: choisirEntrees(entrees) };
}
