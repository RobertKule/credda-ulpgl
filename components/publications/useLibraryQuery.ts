"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { LibraryQuery } from "./library";

const NAMES = ["q", "category", "year"] as const;
export const EMPTY_QUERY: LibraryQuery = { q: "", category: "", year: "" };

const read = (params: { get(name: string): string | null }): LibraryQuery => ({
  q: (params.get("q") ?? "").trim().slice(0, 100),
  category: params.get("category") ?? "",
  year: params.get("year") ?? "",
});
const print = (v: LibraryQuery) => NAMES.map((n) => encodeURIComponent(v[n].trim())).join("&");

/**
 * Recherche et filtres, gardés dans l'adresse : on peut partager un résultat
 * ou revenir en arrière sans rien perdre. La frappe reste immédiate, l'adresse
 * suit un instant après.
 */
export function useLibraryQuery() {
  const params = useSearchParams();
  const inUrl = print(read(params));
  const [query, setQuery] = useState<LibraryQuery>(() => read(params));
  const [seen, setSeen] = useState(inUrl);
  const [written, setWritten] = useState(inUrl);

  // L'adresse a changé sans nous (menu, retour arrière, sujet cliqué) : on la suit.
  if (inUrl !== seen) {
    setSeen(inUrl);
    if (inUrl !== written) {
      setWritten(inUrl);
      setQuery(read(params));
    }
  }

  const wanted = print(query);
  useEffect(() => {
    if (wanted === written) return;
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(window.location.search);
      for (const name of NAMES) {
        const value = query[name].trim();
        if (value) next.set(name, value);
        else next.delete(name);
      }
      const search = next.toString();
      setWritten(wanted);
      window.history.replaceState(null, "", `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [wanted, written, query]);

  const update = (change: Partial<LibraryQuery>) => setQuery((v) => ({ ...v, ...change }));
  return { query, update };
}
