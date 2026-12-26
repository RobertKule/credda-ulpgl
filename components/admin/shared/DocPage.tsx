import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { DocSection } from "@/lib/admin-docs";

const PROSE =
  "mt-4 space-y-4 text-[15px] leading-relaxed text-slate-700 dark:text-zinc-300 [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-amber-600 [&_blockquote]:pl-4 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_code]:text-sm dark:[&_code]:bg-zinc-800 [&_h3]:pt-3 [&_h3]:font-serif [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-slate-900 dark:[&_h3]:text-white [&_img]:w-full [&_img]:rounded-md [&_img]:border [&_img]:border-slate-200 dark:[&_img]:border-zinc-800 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-slate-100 [&_pre]:p-4 dark:[&_pre]:bg-zinc-800 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_table]:w-full [&_table]:text-sm [&_td]:border-t [&_td]:border-slate-200 [&_td]:py-2 [&_td]:pr-4 dark:[&_td]:border-zinc-800 [&_th]:py-2 [&_th]:pr-4 [&_th]:text-left [&_th]:font-semibold [&_th]:text-slate-900 dark:[&_th]:text-white";

/** Une documentation : sommaire, puis les chapitres. */
export default function DocPage({ title, intro, sections }: { title: string; intro: string; sections: DocSection[] }) {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-serif text-3xl font-semibold text-slate-900 md:text-4xl dark:text-white">{title}</h1>
      <p className="mt-2 text-slate-600 dark:text-zinc-400">{intro}</p>
      <nav aria-label="Sommaire" className="mt-6 border-y border-slate-200 py-4 dark:border-zinc-800">
        <ol className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="font-semibold text-green-800 underline-offset-4 hover:underline dark:text-green-400">{s.title}</a>
            </li>
          ))}
        </ol>
      </nav>
      {sections.map((s) => (
        <section key={s.id} id={s.id} className="scroll-mt-4 border-b border-slate-200 py-10 last:border-0 dark:border-zinc-800">
          <h2 className="font-serif text-2xl font-semibold text-slate-900 dark:text-white">{s.title}</h2>
          <div className={PROSE}>
            <div className="overflow-x-auto space-y-4">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  // Les captures sont dans docs/ : servies aux seuls membres connectés.
                  img: ({ src, alt }) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`/api/admin/docs-image/${String(src).split("/").pop()}`} alt={alt ?? ""} loading="lazy" />
                  ),
                }}
              >
                {s.body}
              </ReactMarkdown>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
