"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import Filters from "./Filters";
import OpenBook from "./OpenBook";
import Register from "./Register";
import { Count, NothingFound } from "./Results";
import SearchField from "./SearchField";
import { filterDocs, wordsOf, type LibraryDoc } from "./library";
import WithoutScript from "./WithoutScript";
import { EMPTY_QUERY, useLibraryQuery } from "./useLibraryQuery";

const BOOK_PAGES = 5;

/** La bibliothèque : on cherche, on feuillette les dernières parutions, on consulte le registre. */
export default function LibraryExplorer({ docs }: { docs: LibraryDoc[] }) {
  const t = useTranslations("PublicationsPage");
  const { query, update } = useLibraryQuery();
  const list = useRef<HTMLHeadingElement>(null);
  const found = filterDocs(docs, query);
  const searching = query.q.trim() !== "";

  return (
    <div data-bibliotheque className="bg-background pb-24 lg:pb-36">
      <WithoutScript />
      <header className="mx-auto grid max-w-[1440px] grid-cols-1 gap-x-16 gap-y-8 px-5 pt-10 sm:px-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:px-16 lg:pt-14">
        <h1 className="font-serif text-[clamp(2.75rem,6.2vw,5.75rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-foreground">{t("title")}</h1>
        <SearchField value={query.q} onChange={(q) => update({ q })} onSubmit={() => list.current?.focus()} />
      </header>

      {!searching && docs.length > 0 && <OpenBook docs={docs.slice(0, BOOK_PAGES)} />}

      <div id="bibliotheque" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 sm:px-8 lg:px-16">
        <div className={`flex flex-col gap-x-16 gap-y-8 pb-12 lg:flex-row lg:items-end lg:justify-between lg:pb-20 ${searching ? "pt-10 lg:pt-14" : "pt-16 lg:pt-28"}`}>
          <div>
            <h2 ref={list} tabIndex={-1} className="scroll-mt-32 font-serif text-3xl font-semibold tracking-[-0.025em] text-foreground outline-none lg:text-5xl">
              {searching ? t("register.results") : t("register.title")}
            </h2>
            <div className="mt-3">
              <Count count={found.length} query={query} onReset={() => update(EMPTY_QUERY)} />
            </div>
          </div>
          <div id="domaines" className="scroll-mt-64 lg:w-[33rem] lg:scroll-mt-40">
            <Filters docs={docs} query={query} update={update} />
          </div>
        </div>
        {found.length > 0 ? (
          <Register docs={found} words={wordsOf(query.q)} />
        ) : (
          <NothingFound docs={docs} onSubject={(q) => update({ ...EMPTY_QUERY, q })} />
        )}
      </div>
    </div>
  );
}
