"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import SafeImage from "@/components/ui/SafeImage";
import { Link } from "@/navigation";
import Mark from "./Mark";
import type { LibraryDoc } from "./library";
import styles from "./publications.module.css";

function groupBy(docs: LibraryDoc[], key: "year" | "month") {
  const groups: { label: string; docs: LibraryDoc[] }[] = [];
  for (const d of docs) {
    const last = groups[groups.length - 1];
    if (last?.label === d[key]) last.docs.push(d);
    else groups.push({ label: d[key], docs: [d] });
  }
  return groups;
}

/** Photo de la ligne montrée : elle se découvre une fois chargée, par-dessus la précédente. */
function PlatePhoto({ doc, reveal }: { doc: LibraryDoc; reveal: boolean }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <SafeImage
      src={doc.image}
      alt=""
      fill
      sizes="320px"
      onLoad={() => setLoaded(true)}
      className={`object-cover ${reveal ? styles.plate : ""} ${reveal && loaded ? styles.plateOpen : ""}`}
    />
  );
}

function Row({ doc, words, onShow }: { doc: LibraryDoc; words: string[]; onShow: (doc: LibraryDoc) => void }) {
  const t = useTranslations("PublicationsPage.register");
  const minutes = [doc.minutes && t("minutes", { count: doc.minutes }), doc.pdf && "PDF"].filter(Boolean).join(" · ");
  return (
    <li className="border-t border-border dark:border-white/15">
      <Link
        href={`/publications/${doc.id}`}
        onMouseEnter={() => onShow(doc)}
        onFocus={() => onShow(doc)}
        className="group relative grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 py-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-[#86EFAC] md:grid-cols-[3rem_minmax(0,1fr)_11rem] md:gap-x-6 md:py-6 xl:grid-cols-[3.5rem_minmax(0,1fr)_14rem]"
      >
        <span aria-hidden className="absolute inset-x-0 -top-px h-0.5 origin-left scale-x-0 bg-primary transition-transform duration-500 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none dark:bg-[#86EFAC]" />

        <span className="relative block aspect-[4/5] overflow-hidden bg-muted md:hidden">
          <SafeImage src={doc.image} alt="" fill sizes="88px" className="object-cover" />
        </span>
        <span aria-hidden className="hidden pt-0.5 font-serif text-2xl tabular-nums text-muted-foreground transition-colors group-hover:text-primary dark:group-hover:text-[#86EFAC] md:block">
          {doc.day}
        </span>

        <span className="min-w-0">
          <span className="block font-serif text-lg font-semibold leading-snug tracking-[-0.01em] text-foreground transition-colors group-hover:text-primary dark:group-hover:text-[#86EFAC] md:text-[1.375rem]">
            <Mark text={doc.title} words={words} />
          </span>
          {words.length > 0 && doc.excerpt && (
            <span className="mt-2 line-clamp-3 text-base leading-relaxed text-muted-foreground">
              <Mark text={doc.excerpt} words={words} />
            </span>
          )}
          <span className="mt-2 block text-[15px] leading-snug text-muted-foreground md:sr-only">
            <time dateTime={doc.iso}>{doc.date}</time>
            <span className="md:hidden">{[doc.category, minutes].filter(Boolean).map((v) => ` · ${v}`)}</span>
          </span>
        </span>

        <span className="hidden pt-1 text-[15px] leading-snug text-muted-foreground md:block">
          <span className="block text-foreground"><Mark text={doc.category} words={words} /></span>
          <span className="mt-1 block">{minutes}</span>
        </span>
      </Link>
    </li>
  );
}

function YearSection({ year, docs, words }: { year: string; docs: LibraryDoc[]; words: string[] }) {
  const [shown, setShown] = useState<{ doc: LibraryDoc; under: LibraryDoc | null }>({ doc: docs[0], under: null });
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Un court délai : traverser la liste ne charge pas toutes les photos.
  const show = (doc: LibraryDoc) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => setShown((s) => (s.doc.id === doc.id ? s : { doc, under: s.doc })),
      110
    );
  };

  return (
    <section aria-labelledby={`annee-${year}`} className="grid gap-x-12 lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)] xl:gap-x-20">
      <div>
        <div className="pb-6 lg:sticky lg:top-28 lg:pb-16">
          <h3 id={`annee-${year}`} className="font-serif text-7xl font-semibold leading-none tracking-[-0.05em] text-foreground lg:text-[7rem] xl:text-[8.5rem]">
            {year}
          </h3>
          <div aria-hidden className="relative mt-8 hidden aspect-[4/3] overflow-hidden bg-muted lg:block">
            {shown.under && <PlatePhoto key={shown.under.id} doc={shown.under} reveal={false} />}
            <PlatePhoto key={shown.doc.id} doc={shown.doc} reveal={shown.under !== null} />
          </div>
        </div>
      </div>
      <div className="min-w-0 border-b border-border dark:border-white/15">
        {groupBy(docs, "month").map((month) => (
          <div key={month.label} className="pb-8 last:pb-0">
            <h4 className="pb-3 text-base font-semibold text-primary first-letter:uppercase dark:text-[#86EFAC]">{month.label}</h4>
            <ul>
              {month.docs.map((doc) => <Row key={doc.id} doc={doc} words={words} onShow={show} />)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Le registre : une ligne par document, rangée par année puis par mois. */
export default function Register({ docs, words }: { docs: LibraryDoc[]; words: string[] }) {
  return (
    <div className="space-y-20 lg:space-y-28">
      {groupBy(docs, "year").map(({ label, docs: list }) => (
        <YearSection key={`${label}-${list[0].id}`} year={label} docs={list} words={words} />
      ))}
    </div>
  );
}
