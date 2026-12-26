import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Une adresse collée telle quelle peut faire trois lignes : on garde le début, le lien reste entier. */
const shortUrl = (url: string) => {
  const s = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  return s.length > 48 ? `${s.slice(0, 46)}…` : s;
};

/**
 * Rendu Markdown des annonces.
 *
 * Volontairement plus sobre que celui des publications : pas de HTML brut
 * (une annonce s'affiche sur tout le site, y compris dans le bandeau), pas
 * d'images, et des titres ramenés à une taille de texte courant puisque le
 * titre de l'annonce joue déjà le rôle de titre de page.
 */
export default function AnnouncementMarkdown({ content, className = "" }: { content: string; className?: string }) {
  return (
    <div className={`break-words text-[1.0625rem] leading-[1.7] text-foreground/85 ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          h1: ({ children }) => <h3 className="mb-2 mt-5 font-serif text-xl font-semibold text-foreground first:mt-0">{children}</h3>,
          h2: ({ children }) => <h3 className="mb-2 mt-5 font-serif text-xl font-semibold text-foreground first:mt-0">{children}</h3>,
          h3: ({ children }) => <h4 className="mb-1.5 mt-4 text-base font-bold text-foreground first:mt-0">{children}</h4>,
          h4: ({ children }) => <h4 className="mb-1.5 mt-4 text-base font-bold text-foreground first:mt-0">{children}</h4>,
          p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline decoration-current/40 underline-offset-4 hover:decoration-current dark:text-[#86EFAC]">
              {typeof children === "string" && children === href ? shortUrl(children) : children}
            </a>
          ),
          ul: ({ children }) => <ul className="mb-3 list-disc space-y-1 pl-5 marker:text-primary last:mb-0">{children}</ul>,
          ol: ({ children }) => <ol className="mb-3 list-decimal space-y-1 pl-5 marker:font-semibold marker:text-primary last:mb-0">{children}</ol>,
          li: ({ children }) => <li className="pl-1">{children}</li>,
          strong: ({ children }) => <strong className="font-bold text-foreground">{children}</strong>,
          em: ({ children }) => <em className="italic">{children}</em>,
          blockquote: ({ children }) => (
            <blockquote className="mb-3 border-l border-primary pl-5 italic last:mb-0">{children}</blockquote>
          ),
          code: ({ children }) => <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[15px] text-foreground">{children}</code>,
          pre: ({ children }) => <pre className="mb-3 overflow-x-auto bg-muted p-4 text-[15px] last:mb-0">{children}</pre>,
          hr: () => <hr className="my-5 border-border" />,
          img: () => null,
          table: ({ children }) => (
            <div className="mb-3 overflow-x-auto last:mb-0">
              <table className="w-full border-collapse text-base">{children}</table>
            </div>
          ),
          th: ({ children }) => <th className="border border-border bg-muted px-3 py-1.5 text-left font-semibold text-foreground">{children}</th>,
          td: ({ children }) => <td className="border border-border px-3 py-1.5">{children}</td>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
