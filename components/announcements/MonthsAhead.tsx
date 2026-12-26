import { useTranslations } from "next-intl";
import { dateParts, dayNumber, formatDay, type CalendarNames, type DatedAnnouncement } from "./calendar";
import css from "./announcements.module.css";

/** Les douze prochains mois, avec les jours des annonces. Rendu par le serveur, sans JavaScript. */
export default function MonthsAhead({ items, today, names }: { items: DatedAnnouncement[]; today: number; names: CalendarNames }) {
  const t = useTranslations("AnnouncementsPage");
  const now = dateParts(today);
  const weekdays = t("weekdays").split(" ");

  const byDay = new Map<number, DatedAnnouncement[]>();
  for (const a of items) byDay.set(a.focus, [...(byDay.get(a.focus) ?? []), a]);
  const running = items.filter((a) => a.state === "live" && a.expiry !== null);

  const months = Array.from({ length: 12 }, (_, i) => {
    const m = ((now.m - 1 + i) % 12) + 1;
    const y = now.y + Math.floor((now.m - 1 + i) / 12);
    const from = dayNumber(y, m, 1);
    const length = dateParts(dayNumber(y, m + 1, 1) - 1).d;
    // Le jour 0 (1er janvier 1970) était un jeudi.
    return { y, m, from, length, lead: (((from + 3) % 7) + 7) % 7 };
  });

  return (
    <section data-day={today} aria-labelledby="mois-titre" className="border-t border-foreground/15 px-6 pb-28 pt-16 lg:px-12 lg:pb-36 lg:pt-24">
      <div className="mb-12 grid gap-x-12 gap-y-4 lg:mb-20 lg:grid-cols-[var(--axis)_1fr] lg:items-end">
        <h2 id="mois-titre" className="font-serif text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.03em] text-balance lg:text-[3.75rem]">{t("months.title")}</h2>
        <p className="max-w-[34rem] text-lg leading-relaxed text-foreground/80">{t(items.length ? "months.text" : "months.textEmpty")}</p>
      </div>
      <div role="group" tabIndex={0} aria-labelledby="mois-titre" className={`${css.months} -mx-6 px-6 pb-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary md:mx-0 md:px-0`}>
        {months.map(({ y, m, from, length, lead }) => (
          <div key={from}>
            <h3 className="flex items-baseline justify-between border-b border-foreground/25 pb-2 font-serif text-xl font-semibold">
              <span className="first-letter:uppercase">{names.months[m - 1]}</span>
              <span className="text-base font-normal text-foreground/75">{y}</span>
            </h3>
            <div className="mt-3 grid grid-cols-7 text-center text-[0.9375rem] tabular-nums">
              {weekdays.map((w, i) => <span key={i} aria-hidden className="pb-1.5 text-sm text-foreground/75">{w}</span>)}
              {Array.from({ length }, (_, i) => {
                const day = from + i;
                const here = byDay.get(day);
                const place = i === 0 ? { gridColumnStart: lead + 1 } : undefined;
                const during = day >= today && running.some((a) => day >= a.published && day <= a.expiry!);
                const cell = `flex h-9 items-center justify-center ${during ? "bg-primary/10 dark:bg-[#86EFAC]/12" : ""}`;
                const ring = day === today ? "outline-2 -outline-offset-2 outline-dashed outline-foreground" : "";
                if (!here) {
                  return (
                    <span key={day} aria-hidden style={place} className={`${cell} ${ring} ${day < today ? "text-foreground/45" : "text-foreground/80"}`}>
                      {i + 1}
                    </span>
                  );
                }
                const past = here.every((a) => a.state === "ended");
                return (
                  <span key={day} style={place} className={cell}>
                    <a
                      href={`#annonce-${here[0].id}`}
                      aria-label={`${formatDay(day, names)} : ${here.map((a) => a.title ?? t("untitled", { date: formatDay(a.published, names) })).join(", ")}`}
                      title={here.map((a) => a.title).filter(Boolean).join("\n") || undefined}
                      className={`flex size-9 items-center justify-center rounded-full font-bold transition-transform duration-300 hover:scale-125 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary motion-reduce:transition-none ${ring} ${
                        past ? "border border-foreground/50 text-foreground/75" : "bg-primary text-white dark:bg-[#86EFAC] dark:text-[#052E16]"
                      }`}
                    >
                      {i + 1}
                    </a>
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
