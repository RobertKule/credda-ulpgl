"use client";

import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import { SEARCH_FORM } from "./SearchField";
import { categoriesOf, yearsOf, type LibraryDoc, type LibraryQuery, type Option } from "./library";

function Choice({ name, label, all, value, options, onChange }: {
  name: "category" | "year";
  label: string;
  all: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={`filtre-${name}`} className="block text-[15px] text-muted-foreground">{label}</label>
      <div className="relative">
        <select
          id={`filtre-${name}`}
          name={name}
          form={SEARCH_FORM}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-12 w-full cursor-pointer appearance-none truncate border-b border-foreground/40 bg-transparent pr-8 text-base font-semibold text-foreground transition-colors hover:border-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-[#86EFAC] [&>option]:bg-background [&>option]:text-foreground"
        >
          <option value="">{all}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{`${o.label} (${o.count})`}</option>
          ))}
        </select>
        <ChevronDown size={18} aria-hidden className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2" />
      </div>
    </div>
  );
}

export default function Filters({ docs, query, update }: {
  docs: LibraryDoc[];
  query: LibraryQuery;
  update: (change: Partial<LibraryQuery>) => void;
}) {
  const t = useTranslations("PublicationsPage.filters");
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] gap-5 sm:grid-cols-[minmax(0,20rem)_9rem] sm:gap-8">
      <Choice name="category" label={t("category")} all={t("allCategories")} value={query.category} options={categoriesOf(docs)} onChange={(category) => update({ category })} />
      <Choice name="year" label={t("year")} all={t("allYears")} value={query.year} options={yearsOf(docs)} onChange={(year) => update({ year })} />
    </div>
  );
}
