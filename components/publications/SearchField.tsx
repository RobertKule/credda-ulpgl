"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight, X } from "lucide-react";

export const SEARCH_FORM = "recherche-publications";

/**
 * Le grand champ : une ligne d'écriture, pas une boîte. Les résultats suivent la
 * frappe ; sans JavaScript, le formulaire envoie la recherche au serveur.
 */
export default function SearchField({
  value,
  onChange,
  onSubmit,
  size = "page",
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  size?: "page" | "giant";
  label?: string;
}) {
  const t = useTranslations("PublicationsPage.search");
  const input = useRef<HTMLInputElement>(null);
  const giant = size === "giant";

  return (
    <form
      id={SEARCH_FORM}
      role="search"
      method="get"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <label htmlFor="publications-search" className="block text-base font-semibold text-foreground">
        {label ?? t("label")}
      </label>
      <div className="flex items-center gap-2 border-b-2 border-foreground transition-colors focus-within:border-primary dark:focus-within:border-[#86EFAC]">
        <input
          ref={input}
          id="publications-search"
          name="q"
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          maxLength={100}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t("placeholder")}
          className={`min-w-0 flex-1 bg-transparent font-serif text-foreground outline-none placeholder:text-muted-foreground ${
            giant ? "py-4 text-[1.75rem] tracking-[-0.02em] sm:text-5xl lg:py-6 lg:text-7xl" : "py-3 text-2xl lg:text-[2rem]"
          }`}
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              input.current?.focus();
            }}
            aria-label={t("clear")}
            className="flex size-11 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-[#86EFAC]"
          >
            <X size={22} aria-hidden />
          </button>
        )}
        <button
          type="submit"
          aria-label={t("submit")}
          className={`flex shrink-0 items-center justify-center bg-primary text-white transition-colors hover:bg-[#052E16] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:bg-[#14532D] dark:focus-visible:ring-[#86EFAC] ${
            giant ? "size-12 gap-3 text-lg font-semibold sm:h-14 sm:w-auto sm:px-6 lg:h-16 lg:px-8" : "size-12"
          }`}
        >
          {giant && <span className="max-sm:hidden">{t("go")}</span>}
          <ArrowRight size={giant ? 26 : 22} aria-hidden />
        </button>
      </div>
    </form>
  );
}
