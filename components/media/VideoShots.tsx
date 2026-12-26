"use client";

import { Play } from "lucide-react";
import { useTranslations } from "next-intl";
import Photo from "./Photo";
import s from "./contact.module.css";
import { categoryLabel, splitTitle, type Chosen, type ContactItem } from "./types";

function Poster({ item, sizes, marked, onOpen }: { item: ContactItem; sizes: string; marked: boolean; onOpen: () => void }) {
  const t = useTranslations("MediaCenter");
  return (
    <button
      type="button"
      onClick={onOpen}
      data-media-id={marked ? item.id : undefined}
      aria-label={t("video.watch_title", { title: item.title })}
      style={{ aspectRatio: item.posterRatio }}
      className="group relative block w-full overflow-hidden bg-[#0b120d] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary dark:focus-visible:outline-[#86EFAC]"
    >
      {item.poster && <Photo src={item.poster} alt="" sizes={sizes} className="transition-transform duration-700 ease-out group-hover:scale-[1.03]" />}
      <span className="absolute bottom-0 left-0 flex h-12 items-center gap-2.5 bg-[#0b120d] px-4 text-base font-medium text-white transition-colors group-hover:bg-primary">
        <Play size={15} className="fill-current" /> {(item.posterRatio ?? 1.78) >= 1 && t("video.watch")}
      </span>
    </button>
  );
}

/** Les vidéos comme les plans d'un film : une image, un numéro, un titre. Rien ne se charge avant un clic. */
export default function VideoShots({
  items,
  visible,
  chosen,
  onOpen,
}: {
  items: ContactItem[];
  visible: number;
  chosen: Chosen | null;
  onOpen: (item: ContactItem) => void;
}) {
  const t = useTranslations("MediaCenter");
  const [lead, ...rest] = items.slice(0, visible);
  if (!lead) return null;
  const marked = (m: ContactItem) => chosen?.place === "strip" && chosen.id === m.id;
  const tallLead = (lead.posterRatio ?? 1.78) < 1;

  return (
    <div className="px-5 sm:px-8 lg:px-12 xl:px-16">
      <article className="grid gap-6 lg:grid-cols-12 lg:gap-12">
        <div className={tallLead ? "max-w-sm lg:col-span-4" : "lg:col-span-8"}>
          <Poster item={lead} sizes={tallLead ? "384px" : "(max-width: 1023px) 100vw, 66vw"} marked={marked(lead)} onOpen={() => onOpen(lead)} />
        </div>
        <div className="flex flex-col justify-end lg:col-span-4">
          <p className="text-base text-foreground/75">{t("video.shot", { n: 1 })}, {categoryLabel(lead.category, t)}</p>
          <h3 className="mt-3 font-serif text-2xl font-semibold leading-tight text-balance text-foreground lg:text-4xl">{lead.title}</h3>
          {lead.description && <p className="mt-4 text-base leading-relaxed text-foreground/80">{lead.description}</p>}
        </div>
      </article>

      {rest.length > 0 && (
        <ul className="mt-14 flex flex-wrap gap-x-6 gap-y-12 lg:mt-20">
          {rest.map((m, i) => {
            const [title, detail] = splitTitle(m.title);
            const tall = (m.posterRatio ?? 1.78) < 1;
            return (
              <li key={m.id} className={s.shot} style={{ "--r": m.posterRatio } as React.CSSProperties}>
                <article className={tall ? "grid grid-cols-[11rem_1fr] items-end gap-4 md:block" : ""}>
                  <Poster
                    item={m}
                    sizes={tall ? "(max-width: 767px) 176px, 230px" : "(max-width: 767px) 100vw, 640px"}
                    marked={marked(m)}
                    onOpen={() => onOpen(m)}
                  />
                  <div className="mt-4">
                    <p className="text-base text-foreground/75">{t("video.shot", { n: i + 2 })}</p>
                    <h3 className="mt-1 font-serif text-lg font-semibold leading-snug text-foreground [overflow-wrap:anywhere] lg:text-xl">{title}</h3>
                    {detail && <p className="mt-1.5 text-base leading-snug text-foreground/75">{detail}</p>}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
