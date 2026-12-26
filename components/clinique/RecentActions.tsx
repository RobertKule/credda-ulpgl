import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import SafeImage from "@/components/ui/SafeImage";
import { Link } from "@/navigation";
import type { EditorialItem } from "@/types/editorial";

const plain = (s?: string | null) => (s ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/** Dernières actions de la clinique : la plus récente en grand, les autres en lignes. */
export default async function RecentActions({ items, locale }: { items: EditorialItem[]; locale: string }) {
  const r = await getTranslations({ locale, namespace: "CliniqueRequest.recent" });
  const date = (d: Date) => new Date(d).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });
  const [first, ...others] = items;

  return (
    <section aria-labelledby="actions-titre" className="bg-background px-5 py-20 sm:px-6 lg:px-10 lg:py-28">
      <div className="mx-auto max-w-[1360px]">
        <h2 id="actions-titre" className="font-serif text-4xl font-semibold leading-[1.04] tracking-[-0.025em] lg:text-6xl">{r("title")}</h2>

        <Link href={`/publications/${first.id}`} className="group mt-10 grid gap-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background lg:mt-14 lg:grid-cols-[7fr_5fr] lg:gap-12">
          <div className="relative aspect-[2/1] overflow-hidden bg-muted">
            <SafeImage src={first.coverImage} alt="" fill sizes="(min-width: 1440px) 770px, (min-width: 1024px) 56vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
          </div>
          <div className="flex flex-col lg:justify-end">
            <h3 className="font-serif text-2xl font-semibold leading-snug tracking-[-0.015em] decoration-2 underline-offset-4 group-hover:underline lg:text-[2.1rem] lg:leading-[1.2]">{first.title}</h3>
            <p className="mt-4 line-clamp-4 text-base leading-relaxed text-foreground/80 lg:text-lg">{plain(first.excerpt || first.content).slice(0, 320)}</p>
            <p className="mt-5 text-[15px] text-foreground/75">{date(first.createdAt)}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-base font-semibold">
              {r("read")} <ArrowUpRight size={18} aria-hidden />
            </span>
          </div>
        </Link>

        {others.length > 0 && (
          <ul className="mt-14 border-t border-foreground/25 lg:mt-20">
            {others.map((d) => (
              <li key={d.id} className="border-b border-foreground/25">
                <Link href={`/publications/${d.id}`} className="group grid grid-cols-[1fr_6rem] items-center gap-x-5 gap-y-1 py-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:grid-cols-[1fr_10rem] lg:grid-cols-[14rem_1fr_11rem] lg:gap-x-10 lg:py-6">
                  <p className="text-[15px] text-foreground/75 max-lg:order-2">{date(d.createdAt)}</p>
                  <h3 className="font-serif text-lg font-semibold leading-snug decoration-1 underline-offset-4 group-hover:underline max-lg:order-1 lg:text-2xl">{d.title}</h3>
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted max-lg:order-1 max-lg:col-start-2 max-lg:row-span-2 max-lg:row-start-1">
                    <SafeImage src={d.coverImage} alt="" fill sizes="176px" className="object-cover" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
