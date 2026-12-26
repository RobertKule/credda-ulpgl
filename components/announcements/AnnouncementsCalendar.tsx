"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import AnnouncementEntry from "./AnnouncementEntry";
import TimeBand from "./TimeBand";
import { dateParts, isoDay, type CalendarNames, type DatedAnnouncement } from "./calendar";
import css from "./announcements.module.css";

type Filter = "all" | "live" | "ended";

interface Props {
  items: DatedAnnouncement[];
  /** Textes déjà mis en forme par le serveur, par identifiant d'annonce. */
  bodies: Record<string, React.ReactNode>;
  today: number;
  names: CalendarNames;
}

/** Sans annonce, la page montre la date du jour : c'est encore un calendrier. */
function NothingYet({ today, names }: { today: number; names: CalendarNames }) {
  const t = useTranslations("AnnouncementsPage");
  const { d, m, y } = dateParts(today);
  const link = "min-h-11 text-lg font-semibold text-primary underline decoration-current/35 underline-offset-[6px] hover:decoration-current dark:text-[#86EFAC]";
  return (
    <div className={`${css.first} lg:grid lg:grid-cols-[var(--axis)_1fr]`}>
      <div className="px-6 pt-8 lg:pb-16 lg:pl-12 lg:pt-10">
        <p className="text-base font-medium text-foreground/75">{t("today")}</p>
        <time dateTime={isoDay(today)} className="mt-4 flex flex-col">
          <span className={`${css.numeral} text-primary dark:text-[#86EFAC]`}>{d}</span>
          <span className="mt-6 font-serif text-[clamp(2.25rem,4.4vw,4rem)] font-medium leading-[1.1] tracking-[-0.02em] first-letter:uppercase"> {names.months[m - 1]} {y}</span>
        </time>
      </div>
      <div className="px-6 pb-16 pt-10 lg:border-l lg:border-foreground/15 lg:px-12">
        <h2 className="max-w-xl font-serif text-[1.75rem] font-semibold leading-[1.14] tracking-[-0.015em] text-balance lg:text-[2.6rem]">{t("empty")}</h2>
        <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-foreground/80">{t("emptyHint")}</p>
        <p className="mt-7 flex flex-wrap gap-x-8 gap-y-3">
          <Link href="/publications" className={link}>{t("emptyPublications")}</Link>
          <Link href="/contact" className={link}>{t("emptyContact")}</Link>
        </p>
      </div>
    </div>
  );
}

export default function AnnouncementsCalendar({ items, bodies, today, names }: Props) {
  const t = useTranslations("AnnouncementsPage");
  const [filter, setFilter] = useState<Filter>("all");
  const [opened, setOpened] = useState<Record<string, boolean>>({});

  const shown = useMemo(() => items.filter((a) => filter === "all" || (filter === "ended") === (a.state === "ended")), [items, filter]);
  const live = items.filter((a) => a.state !== "ended").length;

  // Lien direct (#annonce-…) : l'annonce visée s'affiche en entier, quel que soit le filtre.
  useEffect(() => {
    const go = () => {
      const hash = window.location.hash.slice(1);
      const item = items.find((a) => `annonce-${a.id}` === hash);
      if (!item) return;
      setFilter("all");
      setOpened((o) => ({ ...o, [item.id]: true }));
      requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView()));
    };
    const raf = requestAnimationFrame(go);
    window.addEventListener("hashchange", go);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", go);
    };
  }, [items]);

  const choose = (f: Filter) => {
    setFilter(f);
    // Sinon, recliquer sur le même jour du calendrier ne déclencherait plus rien.
    if (window.location.hash) window.history.replaceState(null, "", window.location.pathname + window.location.search);
  };

  const filters: { id: Filter; count: number }[] = [
    { id: "all", count: items.length },
    { id: "live", count: live },
    { id: "ended", count: items.length - live },
  ];
  const firstEnded = shown.findIndex((a) => a.state === "ended");

  return (
    <>
      <header className="grid gap-x-12 gap-y-5 px-6 pb-6 pt-10 lg:grid-cols-[1fr_auto] lg:items-end lg:px-12 lg:pb-9 lg:pt-16">
        <h1 className="max-w-[12ch] font-serif text-[clamp(2.75rem,5vw,4.6rem)] font-semibold leading-none tracking-[-0.035em] text-balance sm:max-w-none">{t("heading")}</h1>
        {items.length > 0 && (
          <div role="group" aria-label={t("filters.label")} className="flex flex-wrap gap-x-5 sm:gap-x-7">
            {filters.map(({ id, count }) => (
              <button
                key={id}
                type="button"
                aria-pressed={filter === id}
                onClick={() => choose(id)}
                className={`min-h-11 border-b-2 text-base transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-[#86EFAC] sm:text-lg ${
                  filter === id ? "border-primary font-semibold text-foreground dark:border-[#86EFAC]" : "border-transparent text-foreground/75 hover:text-foreground"
                }`}
              >
                {t(`filters.${id}`)} <span className="tabular-nums">({count})</span>
              </button>
            ))}
          </div>
        )}
      </header>

      <TimeBand items={items} today={today} names={names} listKey={filter} />

      <section id="annonces-liste" aria-label={t("title")} className="scroll-mt-20">
        {items.length === 0 ? (
          <NothingYet today={today} names={names} />
        ) : shown.length === 0 ? (
          <p className="px-6 py-24 font-serif text-3xl lg:px-12 lg:py-40 lg:text-5xl">{t(filter === "live" ? "noneLive" : "noneEnded")}</p>
        ) : (
          <ol key={filter}>
            {shown.map((a, i) => (
              <AnnouncementEntry
                key={a.id}
                item={a}
                body={bodies[a.id]}
                names={names}
                first={i === 0}
                age={a.state === "ended" ? i - firstEnded : 0}
                open={opened[a.id] ?? (i === 0 && items.length < 4)}
                onToggle={(v) => setOpened((o) => ({ ...o, [a.id]: v }))}
              />
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
