import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ON_ROAD, PAD, Stop, TITLE, Way } from "@/components/about/Way";
import s from "@/components/about/about.module.css";

interface Milestone {
  year: string;
  title: string;
  desc: string;
}

/** Années accompagnées d'une photo. */
const PHOTOS: Record<string, string> = { "2026": "/images/parcours/cours-makoki-2026.webp" };

/** Nombre d'années sur chaque lacet ; les suivantes, s'il y en a, vont par deux. */
const LACETS = [3, 3, 2, 2];

/** Colonnes d'un lacet. Un lacet sur deux se lit de droite à gauche, dans le sens de la route. */
const COLS: Record<number, string[]> = {
  3: ["lg:col-start-1 lg:col-span-4", "lg:col-start-5 lg:col-span-4", "lg:col-start-9 lg:col-span-4"],
  2: ["lg:col-start-1 lg:col-span-6", "lg:col-start-7 lg:col-span-6"],
  1: ["lg:col-start-1 lg:col-span-12"],
};
const PHOTO_COLS = { photo: "lg:col-start-1 lg:col-span-8", other: "lg:col-start-9 lg:col-span-4" };

/**
 * Étape 3 : la route monte en lacets, comme celles des collines. Chaque année
 * est une borne qui s'allume quand la route, et le personnage, l'atteignent.
 */
export default async function AboutJourney() {
  const t = await getTranslations("AboutPage");
  const items = t.raw("history.timeline") as Milestone[];
  const rows: Milestone[][] = [];
  for (let at = 0; at < items.length; ) {
    const n = LACETS[rows.length] ?? 2;
    rows.push(items.slice(at, at + n));
    at += n;
  }

  return (
    <section id="parcours" className={`relative mt-20 scroll-mt-16 pb-20 pt-20 lg:mt-24 lg:pb-28 lg:pt-28 ${PAD}`}>
      <div aria-hidden className="absolute inset-0 -z-20 bg-[#EEF4EF] dark:bg-[#081A0E]" />

      <div className="relative">
        <Way className="left-0 top-0 hidden lg:block" />
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-16 lg:px-20 xl:px-24 lg:pb-52 lg:pt-10">
          <h2 className={`${TITLE} text-5xl leading-[0.95] sm:text-6xl lg:text-[clamp(6rem,10vw,9rem)]`}>{t("q.since.question")}</h2>
          <p className="mt-6 max-w-[26ch] text-lg leading-relaxed lg:mt-0 lg:pb-4 lg:text-xl">{t("q.since.answer")}</p>
        </div>
      </div>

      <div data-walk className="mt-14 lg:mt-0">
        {rows.map((row, r) => {
          const back = r % 2 === 1;
          return (
            <ol
              key={row[0].year}
              start={rows.slice(0, r).flat().length + 1}
              className={`relative lg:grid lg:grid-cols-12 lg:gap-x-6 lg:px-20 xl:gap-x-12 xl:px-24 ${r < rows.length - 1 ? "lg:pb-52" : ""}`}
            >
              <Way className={`top-0 hidden lg:block ${back ? "left-0" : "left-full"}`} />
              {row.map((m, i) => {
                const photo = PHOTOS[m.year];
                const withPhoto = row.some((q) => PHOTOS[q.year]);
                const cols = withPhoto && back && row.length === 2 ? (photo ? PHOTO_COLS.photo : PHOTO_COLS.other) : COLS[row.length][back ? row.length - 1 - i : i];
                return (
                  <li key={m.year} className={`relative mb-14 lg:row-start-1 lg:mb-0 lg:pt-8 ${cols}`}>
                    <Stop kind="year" className={`top-5 lg:-top-[11px] ${ON_ROAD}`} />
                    <p className={`${s.year} font-serif font-semibold leading-none tracking-[-0.04em] lining-nums ${photo ? "text-[5.5rem] lg:text-[clamp(9rem,14.4vw,13rem)]" : "text-[4.5rem] lg:text-[clamp(5rem,8vw,7.5rem)]"}`}>
                      {m.year}
                      <span aria-hidden>{m.year}</span>
                    </p>
                    {photo && (
                      <div className={`${s.opens} relative -mr-5 mt-4 aspect-[3/2] overflow-hidden sm:-mr-8 lg:mr-0 lg:mt-6 lg:aspect-[16/9]`}>
                        <Image src={photo} alt={t("alt.makoki")} fill sizes="(min-width:1024px) 56vw, 90vw" className="object-cover" />
                      </div>
                    )}
                    <h3 className={`mt-4 font-serif font-semibold leading-tight ${photo ? "text-3xl lg:mt-8 lg:text-4xl" : "text-2xl lg:text-[1.75rem]"}`}>{m.title}</h3>
                    <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-foreground/80 lg:text-[17px]">{m.desc}</p>
                  </li>
                );
              })}
            </ol>
          );
        })}
      </div>
    </section>
  );
}
