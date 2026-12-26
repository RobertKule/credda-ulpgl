"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import { TEXT_LINK } from "@/components/home/motion";
import { frequentSubjects, type LibraryDoc, type LibraryQuery } from "./library";

const isActive = (q: LibraryQuery) => !!(q.q.trim() || q.category || q.year);

/** Nombre de résultats, annoncé aux lecteurs d'écran, et retour à tout le fonds. */
export function Count({ count, query, onReset }: { count: number; query: LibraryQuery; onReset: () => void }) {
  const t = useTranslations("PublicationsPage.count");
  const q = query.q.trim();
  return (
    <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
      <p role="status" className="text-lg text-foreground [overflow-wrap:anywhere]">
        {q ? t("matching", { count, query: q }) : t("total", { count })}
      </p>
      {isActive(query) && (
        <button type="button" onClick={onReset} className={`${TEXT_LINK} min-h-11 text-base! text-primary dark:text-[#86EFAC]`}>
          {t("reset")}
        </button>
      )}
    </div>
  );
}

/** Rien trouvé : on dit quoi essayer, avec des sujets qui existent vraiment. */
export function NothingFound({ docs, onSubject }: { docs: LibraryDoc[]; onSubject: (subject: string) => void }) {
  const t = useTranslations("PublicationsPage.none");
  const subjects = frequentSubjects(docs, 6);
  return (
    <div className="grid gap-x-20 gap-y-10 border-t border-border pt-10 dark:border-white/15 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div>
        <p className="font-serif text-2xl font-semibold leading-snug text-foreground">{t("title")}</p>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">{t("hint")}</p>
        <Link href="/contact" className={`${TEXT_LINK} mt-5 min-h-11 text-base! text-primary dark:text-[#86EFAC]`}>{t("contact")}</Link>
      </div>
      {subjects.length > 0 && (
        <div>
          <p className="text-base text-muted-foreground">{t("try")}</p>
          <ul className="mt-3">
            {subjects.map((s) => (
              <li key={s.value}>
                <button
                  type="button"
                  onClick={() => onSubject(s.label)}
                  className="min-h-12 py-1 text-left font-serif text-2xl text-foreground underline decoration-transparent underline-offset-[6px] transition-colors hover:text-primary hover:decoration-current focus:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:text-[#86EFAC] dark:focus-visible:ring-[#86EFAC] lg:text-3xl"
                >
                  {s.label} <span className="font-sans text-base text-muted-foreground">({s.count})</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
