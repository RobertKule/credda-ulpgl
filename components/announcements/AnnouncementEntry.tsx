"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { dateParts, formatDay, isoDay, type CalendarNames, type DatedAnnouncement } from "./calendar";
import css from "./announcements.module.css";

/** L'urgence donne sa couleur à la date ; elle est toujours écrite aussi. */
const INK: Record<DatedAnnouncement["level"], string> = {
  INFO: "[--ink:#166534] dark:[--ink:#86EFAC]",
  WARNING: "[--ink:#8A5200] dark:[--ink:#F5C26B]",
  CRITICAL: "[--ink:#B42318] dark:[--ink:#FF9A8B]",
};

const ACTION =
  "min-h-11 text-base font-semibold underline decoration-current/35 underline-offset-[6px] transition-colors hover:decoration-current focus:outline-none focus-visible:ring-2 focus-visible:ring-current";

interface Props {
  item: DatedAnnouncement;
  body: React.ReactNode;
  names: CalendarNames;
  first: boolean;
  /** Rang parmi les annonces passées : plus elle est ancienne, plus sa date pâlit. */
  age: number;
  open: boolean;
  onToggle: (open: boolean) => void;
}

export default function AnnouncementEntry({ item, body, names, first, age, open, onToggle }: Props) {
  const t = useTranslations("AnnouncementsPage");
  const [copied, setCopied] = useState(false);
  const ended = item.state === "ended";
  const { d, m, y } = dateParts(item.focus);
  const anchor = `annonce-${item.id}`;
  const clipped = item.long && !open;

  const heading = item.kind === "cited" ? t("date.next") : item.kind === "published" ? t("date.published") : ended ? t("date.ended") : t("date.until");
  const countdown =
    item.kind === "published"
      ? ended ? t("count.archived") : t("count.none")
      : ended
      ? t("count.ago", { count: -item.left })
      : item.kind === "until"
      ? item.left === 0 ? t("count.last") : t("count.still", { count: item.left })
      : item.left === 0
      ? t("count.today")
      : item.left === 1
      ? t("count.tomorrow")
      : t("count.in", { count: item.left });

  const copy = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${anchor}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Copie refusée : le lien se met au moins dans la barre d'adresse.
      window.history.replaceState(null, "", `#${anchor}`);
    }
  };

  const toggle = () => {
    onToggle(!open);
    const el = document.getElementById(anchor);
    if (open && el && el.getBoundingClientRect().top < 0) el.scrollIntoView();
  };

  const size = first ? "" : ended ? (age < 2 ? "text-[6.5rem]" : "text-[4.5rem]") : "text-[8.5rem] lg:text-[12rem]";

  return (
    <li
      id={anchor}
      data-day={item.focus}
      className={`${css.entry} ${first ? css.first : ""} ${INK[item.level]} relative scroll-mt-44 border-foreground/15 lg:grid lg:grid-cols-[var(--axis)_1fr] ${first ? "" : "border-t"}`}
    >
      <div className={`px-6 lg:pl-12 ${first ? "pt-8 lg:pb-16 lg:pt-10" : ended ? "pt-9 lg:pb-12" : "pt-12 lg:pb-16"}`}>
        <div className="lg:sticky lg:top-44">
          <p className="text-base font-medium text-foreground/75">{heading}</p>
          <time dateTime={isoDay(item.focus)} className={`mt-4 flex ${first ? "flex-col" : "items-end gap-5"}`}>
            <span className="sr-only">{formatDay(item.focus, names)}</span>
            <span
              aria-hidden
              className={`${css.numeral} ${size} ${ended ? "text-foreground" : "text-[var(--ink)]"}`}
              style={ended ? { opacity: Math.max(0.28, 0.6 - age * 0.06) } : undefined}
            >
              {d}
            </span>
            <span
              aria-hidden
              className={`font-serif font-medium leading-[1.1] tracking-[-0.02em] first-letter:uppercase ${ended ? "text-foreground/70" : "text-foreground"} ${
                first ? "mt-6 text-[clamp(2.25rem,4.4vw,4rem)]" : ended && age > 1 ? "text-xl" : "text-2xl lg:text-3xl"
              }`}
            >
              {names.months[m - 1]}{first ? " " : <br />}{y}
            </span>
          </time>
          <p className={`mt-4 font-semibold ${ended ? "text-base text-foreground/75" : `text-[var(--ink)] ${first ? "text-2xl lg:text-[1.75rem]" : "text-xl"}`}`}>{countdown}</p>
        </div>
      </div>

      <div className={`min-w-0 px-6 lg:border-l lg:border-foreground/15 lg:pl-12 lg:pr-12 ${first ? "pb-16 pt-9 lg:pb-24 lg:pt-10" : ended ? "pb-11 pt-6 lg:pt-9" : "pb-14 pt-7 lg:pb-16 lg:pt-12"}`}>
        <article className="max-w-[40rem]">
          <p className="text-base text-foreground/75">
            <span className={item.level === "INFO" || ended ? "" : "font-bold text-[var(--ink)]"}>{t(`level.${item.level}`)}</span>
            {item.kind !== "published" && <>, {t("meta.published", { date: formatDay(item.published, names) })}</>}
          </p>
          {item.title ? (
            <h2 className={`mt-3 font-serif font-semibold leading-[1.14] tracking-[-0.015em] text-balance ${first ? "text-[1.75rem] lg:text-[2.6rem]" : ended ? "text-2xl" : "text-[1.65rem] lg:text-[2rem]"}`}>
              {item.title}
            </h2>
          ) : (
            <h2 className="sr-only">{t("untitled", { date: formatDay(item.published, names) })}</h2>
          )}
          {/* Un lien atteint au clavier dans la partie masquée ouvre le texte. */}
          <div
            id={`${anchor}-texte`}
            onFocusCapture={() => clipped && onToggle(true)}
            className={`mt-5 ${clipped ? `${css.clip} ${first ? "max-h-80" : ended ? "max-h-20" : "max-h-40"}` : ""}`}
          >
            {body}
          </div>
          {item.kind === "cited" && item.expiry !== null && item.expiry !== item.focus && (
            <p className="mt-5 text-base text-foreground/75">{t("meta.online", { date: formatDay(item.expiry, names) })}</p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-x-8">
            {item.long && (
              <button type="button" onClick={toggle} aria-expanded={open} aria-controls={`${anchor}-texte`} className={`${ACTION} text-primary dark:text-[#86EFAC]`}>
                {open ? t("less") : t("more")}
                {item.title && <span className="sr-only"> : {item.title}</span>}
              </button>
            )}
            <button type="button" onClick={copy} className={`${ACTION} text-foreground/75`}>
              <span aria-live="polite">{copied ? t("copied") : t("copy")}</span>
              {item.title && <span className="sr-only"> : {item.title}</span>}
            </button>
          </div>
        </article>
      </div>
    </li>
  );
}
