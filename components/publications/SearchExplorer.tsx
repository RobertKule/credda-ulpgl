"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import { TEXT_LINK } from "@/components/home/motion";
import Filters from "./Filters";
import Mark from "./Mark";
import Register from "./Register";
import { Count, NothingFound } from "./Results";
import SearchField from "./SearchField";
import { filterDocs, matches, subjectsOf, wordsOf, type LibraryDoc, type LibraryPdf, type LibraryPerson } from "./library";
import WithoutScript from "./WithoutScript";
import { EMPTY_QUERY, useLibraryQuery } from "./useLibraryQuery";

const ROW = "grid gap-x-8 gap-y-1 border-t border-border py-5 dark:border-white/15 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]";
const NAME = "font-serif text-xl font-semibold text-foreground underline decoration-transparent underline-offset-[5px] transition-colors hover:text-primary hover:decoration-current focus:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:text-[#86EFAC] dark:focus-visible:ring-[#86EFAC] md:text-2xl";
const HEADING = "mb-6 font-serif text-3xl font-semibold tracking-[-0.025em] text-foreground outline-none lg:text-4xl";

/** L'index des sujets, comme à la fin d'un livre : un mot, des points, un nombre. */
function SubjectIndex({ docs }: { docs: LibraryDoc[] }) {
  const t = useTranslations("SearchPage");
  const subjects = subjectsOf(docs);
  if (subjects.length === 0) return null;
  return (
    <section aria-labelledby="index-sujets" className="grid gap-x-20 gap-y-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div>
        <h2 id="index-sujets" className={HEADING}>{t("index.title")}</h2>
        <p className="max-w-sm text-base leading-relaxed text-muted-foreground lg:text-[17px]">{t("index.text")}</p>
        <Link href="/publications#bibliotheque" className={`${TEXT_LINK} mt-6 min-h-11 text-base! text-primary dark:text-[#86EFAC]`}>
          {t("index.all", { count: docs.length })}
        </Link>
      </div>
      <ul className="gap-x-16 md:columns-2">
        {subjects.map((s, i) => {
          const letter = s.value[0].toUpperCase();
          const first = subjects[i - 1]?.value[0].toUpperCase() !== letter;
          return (
            <li key={s.value} className={`flex break-inside-avoid ${first && i > 0 ? "mt-4" : ""}`}>
              <span aria-hidden className="w-9 shrink-0 pt-1 font-serif text-2xl leading-9 text-primary dark:text-[#86EFAC]">{first ? letter : ""}</span>
              <Link
                href={{ pathname: "/search", query: { q: s.label } }}
                className="group flex min-h-11 min-w-0 flex-1 items-baseline gap-2 py-2 text-[17px] text-foreground transition-colors hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:text-[#86EFAC] dark:focus-visible:ring-[#86EFAC]"
              >
                <span className="min-w-0">{s.label}</span>
                <span aria-hidden className="min-w-4 flex-1 border-b-2 border-dotted border-foreground/30 transition-colors group-hover:border-current" />
                <span className="tabular-nums">{s.count}<span className="sr-only"> {t("index.documents", { count: s.count })}</span></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function SearchExplorer({ docs, people, pdfs }: { docs: LibraryDoc[]; people: LibraryPerson[]; pdfs: LibraryPdf[] }) {
  const t = useTranslations("SearchPage");
  const { query, update } = useLibraryQuery();
  const results = useRef<HTMLDivElement>(null);
  const words = wordsOf(query.q);
  const active = words.length > 0 || !!query.category || !!query.year;
  const reset = () => update(EMPTY_QUERY);

  const foundDocs = active ? filterDocs(docs, query) : [];
  // Un filtre de catégorie ne concerne que les documents en ligne ; l'année vaut aussi pour les PDF.
  const foundPdfs = words.length > 0 && !query.category
    ? pdfs.filter((p) => (!query.year || p.year === query.year) && matches(words, [p.title, p.authors]))
    : [];
  const foundPeople = words.length > 0 && !query.category && !query.year
    ? people.filter((m) => matches(words, [m.name, m.role]))
    : [];
  const total = foundDocs.length + foundPdfs.length + foundPeople.length;

  return (
    <div data-bibliotheque className="bg-background pb-24 lg:pb-36">
      <WithoutScript />
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-16">
        <header className="pt-10 lg:pt-16">
          <h1 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-foreground lg:text-3xl">{t("title")}</h1>
          <div className="mt-4 lg:mt-6">
            <SearchField size="giant" label={t("label")} value={query.q} onChange={(q) => update({ q })} onSubmit={() => results.current?.focus()} />
          </div>
          <p className="mt-4 text-base text-muted-foreground lg:text-[17px]">{t("scope")}</p>
        </header>

        <div ref={results} tabIndex={-1} className="scroll-mt-24 pt-14 outline-none lg:pt-24">
          {!active ? (
            <SubjectIndex docs={docs} />
          ) : (
            <>
              <div className="flex flex-col gap-x-16 gap-y-8 pb-12 lg:flex-row lg:items-end lg:justify-between lg:pb-16">
                <Count count={total} query={query} onReset={reset} />
                <div className="lg:w-[33rem]"><Filters docs={docs} query={query} update={update} /></div>
              </div>

              {total === 0 && <NothingFound docs={docs} onSubject={(q) => update({ ...EMPTY_QUERY, q })} />}

              <div className="space-y-20 lg:space-y-28">
                {foundPeople.length > 0 && (
                  <section aria-labelledby="resultats-equipe">
                    <h2 id="resultats-equipe" className={HEADING}>{t("sections.members")}</h2>
                    <ul className="border-b border-border dark:border-white/15">
                      {foundPeople.map((m) => (
                        <li key={m.id} className={ROW}>
                          <div><Link href={m.slug ? `/team/${m.slug}` : "/team"} className={NAME}><Mark text={m.name} words={words} /></Link></div>
                          <p className="text-base leading-relaxed text-muted-foreground"><Mark text={m.role} words={words} /></p>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {foundDocs.length > 0 && (
                  <section aria-labelledby="resultats-documents">
                    <h2 id="resultats-documents" className={`${HEADING} lg:mb-10`}>{t("sections.articles")}</h2>
                    <Register docs={foundDocs} words={words} />
                  </section>
                )}
                {foundPdfs.length > 0 && (
                  <section aria-labelledby="resultats-pdf">
                    <h2 id="resultats-pdf" className={HEADING}>{t("sections.publications")}</h2>
                    <ul className="border-b border-border dark:border-white/15">
                      {foundPdfs.map((p) => (
                        <li key={p.id} className={ROW}>
                          <div><a href={p.url} target="_blank" rel="noopener noreferrer" className={NAME}><Mark text={p.title} words={words} /><span className="sr-only"> {t("newTab")}</span></a></div>
                          <p className="text-base leading-relaxed text-muted-foreground"><Mark text={p.authors} words={words} /> · {p.year}</p>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
