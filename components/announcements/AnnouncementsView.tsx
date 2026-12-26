import AnnouncementMarkdown from "./AnnouncementMarkdown";
import AnnouncementsCalendar from "./AnnouncementsCalendar";
import MonthsAhead from "./MonthsAhead";
import { calendarNames, dateAnnouncements, dayOf, type AnnouncementItem } from "./calendar";
import css from "./announcements.module.css";

/** Composant serveur : dates et textes sont calculés ici, le navigateur ne reçoit pas le lecteur Markdown. */
export default function AnnouncementsView({ items, now, locale }: { items: AnnouncementItem[]; now: string; locale: string }) {
  const today = dayOf(now);
  const names = calendarNames(locale);
  const dated = dateAnnouncements(items, today);
  const bodies = Object.fromEntries(items.map((a) => [a.id, <AnnouncementMarkdown key={a.id} content={a.content} />]));

  return (
    <div className={`${css.page} bg-background text-foreground`}>
      <AnnouncementsCalendar items={dated} bodies={bodies} today={today} names={names} />
      <MonthsAhead items={dated} today={today} names={names} />
    </div>
  );
}
