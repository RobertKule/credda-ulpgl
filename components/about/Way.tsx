import s from "@/components/about/about.module.css";

/** Repère de la route : elle traverse la page jusqu'ici, puis redescend. Un repère masqué est ignoré. */
export function Way({ className }: { className: string }) {
  return <span aria-hidden data-way className={`${s.way} ${className}`} />;
}

/** Borne posée sur la route, allumée à son passage. */
export function Stop({ className = "", kind = "", dark = false }: { className?: string; kind?: "year" | ""; dark?: boolean }) {
  return <span aria-hidden data-stop={kind} className={`${s.stop} ${dark ? s.onDark : ""} ${className}`} />;
}

/** Marges communes : sur téléphone, la route occupe le bord gauche. */
export const PAD = "pl-12 pr-5 sm:pr-8 lg:px-12";

/** Position d'une borne : sur le bord au téléphone, à l'origine du bloc sur grand écran. */
export const ON_ROAD = "-left-[39px] lg:-left-[11px]";

export const TITLE = "font-serif font-semibold tracking-[-0.03em] text-balance";

export const LINK =
  "group inline-flex min-h-11 items-center gap-3 text-lg font-semibold underline decoration-2 underline-offset-8 decoration-current/35 transition-colors hover:decoration-current focus:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-4 focus-visible:ring-offset-transparent lg:text-xl";
