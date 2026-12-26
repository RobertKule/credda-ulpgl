"use client";

import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { TEXT_LINK } from "@/components/home/motion";
import ContactSheet from "./ContactSheet";
import FilmStrip from "./FilmStrip";
import VideoShots from "./VideoShots";
import MediaLightbox from "./MediaLightbox";
import { useMediaDeepLink } from "./useMediaDeepLink";
import { categoryLabel, splitTitle, type Chosen, type ContactItem } from "./types";

type Kind = "all" | "gallery" | "videos";
type Sort = "default" | "recent" | "oldest" | "title";

const ALL = "all";
/** Séries et vidéos montrées avant d'appuyer sur « Voir la suite ». */
const STEP = 9;
const PAD = "px-5 sm:px-8 lg:px-12 xl:px-16";

/** Recherche sans tenir compte des accents ni des majuscules. */
const plain = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const field =
  "h-12 w-full border-0 border-b border-foreground/30 bg-transparent text-base text-foreground placeholder:text-foreground/60 focus:border-foreground focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:focus-visible:outline-[#86EFAC] [&>option]:bg-background";

/** Une série : son texte et sa bande. La composition dépend du nombre de vues. */
function Series({ item, flip, chosen, onOpen }: { item: ContactItem; flip: boolean; chosen: Chosen | null; onOpen: (file: number) => void }) {
  const t = useTranslations("MediaCenter");
  const count = item.files.length;
  const [title, detail] = splitTitle(item.title);
  const long = count > 5;

  const heading = (
    <h3 className={`font-serif font-semibold leading-[1.12] tracking-[-0.015em] text-balance text-foreground ${long ? "text-3xl lg:text-5xl" : "text-2xl lg:text-3xl"}`}>
      {title}
      {detail && <span className={`mt-3 block font-normal leading-snug tracking-normal text-foreground/80 ${long ? "text-xl lg:text-2xl" : "text-lg lg:text-xl"}`}>{detail}</span>}
    </h3>
  );
  const facts = (
    <p className="text-base leading-relaxed text-foreground/75">
      {t("strip.photos", { count })}, {categoryLabel(item.category, t)}
      <br />
      {t("strip.online", { date: item.dateLabel })}
    </p>
  );
  const text = item.description && <p className="max-w-[62ch] text-base leading-relaxed text-foreground/80">{item.description}</p>;

  if (long) {
    return (
      <article>
        <div className={`mb-8 grid gap-6 lg:mb-10 lg:grid-cols-12 lg:gap-12 ${PAD}`}>
          <div className="lg:col-span-7">{heading}</div>
          <div className="space-y-4 lg:col-span-5 lg:pt-2">
            {text}
            {facts}
          </div>
        </div>
        <FilmStrip item={item} size="tall" chosen={chosen} onOpen={onOpen} inset={PAD} />
      </article>
    );
  }

  return (
    <article className="grid gap-7 lg:grid-cols-12 lg:items-end lg:gap-0">
      <div className={`space-y-5 lg:col-span-4 ${PAD} lg:pr-0 xl:pr-0 ${flip ? "lg:order-2 lg:pl-8 lg:pr-12 xl:pl-8 xl:pr-16" : ""}`}>
        {heading}
        {text}
        {facts}
      </div>
      <div className="min-w-0 lg:col-span-8">
        <FilmStrip item={item} size={count === 1 ? "tall" : "medium"} chosen={chosen} onOpen={onOpen} inset={flip ? PAD : "px-5 sm:px-8 lg:px-10"} fromLeft={flip} />
      </div>
    </article>
  );
}

export default function Mediatheque({ items, firstId }: { items: ContactItem[]; firstId: string | null }) {
  const t = useTranslations("MediaCenter");
  const [kind, setKind] = useState<Kind>("all");
  const [category, setCategory] = useState(ALL);
  const [sort, setSort] = useState<Sort>("default");
  const [query, setQuery] = useState("");
  const [seriesShown, setSeriesShown] = useState(STEP);
  const [videosShown, setVideosShown] = useState(STEP);
  const [chosen, setChosen] = useState<Chosen | null>(null);
  const [viewer, setViewer] = useState<{ list: ContactItem[]; index: number; file: number; clicked: boolean } | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(items.map((m) => m.category))).sort((a, b) => a.localeCompare(b)),
    [items]
  );
  const totals = useMemo(() => {
    const series = items.filter((m) => m.type === "IMAGE");
    return { series: series.length, videos: items.length - series.length, photos: series.reduce((n, m) => n + m.files.length, 0) };
  }, [items]);

  const words = useDeferredValue(query);
  const found = useMemo(() => {
    const wanted = plain(words).split(/\s+/).filter(Boolean);
    const list = items.filter((m) => {
      if (category !== ALL && m.category !== category) return false;
      if (wanted.length === 0) return true;
      const text = plain(`${m.title} ${m.description ?? ""} ${m.category} ${categoryLabel(m.category, t)}`);
      return wanted.every((w) => text.includes(w));
    });
    if (sort === "title") list.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "recent") list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    if (sort === "oldest") list.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    return list;
  }, [items, words, category, sort, t]);
  const series = useMemo(() => found.filter((m) => m.type === "IMAGE"), [found]);
  const videos = useMemo(() => found.filter((m) => m.type === "VIDEO"), [found]);

  // ─── Visionneuse ───
  const open = (item: ContactItem, file: number, place: Chosen["place"], clicked = true) => {
    const visible = item.type === "VIDEO" ? videos : series;
    // Depuis la planche du haut ou un lien, le média peut être caché par un filtre.
    const list = visible.some((m) => m.id === item.id) ? visible : items.filter((m) => m.type === item.type);
    setChosen({ id: item.id, file, place });
    setViewer({ list, index: list.findIndex((m) => m.id === item.id), file, clicked });
  };
  const step = (dir: 1 | -1) => {
    if (!viewer) return;
    const index = (viewer.index + dir + viewer.list.length) % viewer.list.length;
    setChosen({ id: viewer.list[index].id, file: 0, place: "strip" });
    setViewer({ ...viewer, index, file: 0 });
  };
  const onFileChange = useCallback((file: number) => {
    setChosen((c) => (c && c.file !== file ? { ...c, file, place: "strip" } : c));
  }, []);
  const current = viewer ? viewer.list[viewer.index] : null;

  // Lien direct : ?media=<id> ouvre le média, même s'il n'est pas affiché dans la page.
  useMediaDeepLink(
    current?.id ?? null,
    (id) => {
      const target = items.find((m) => m.id === id);
      if (target) open(target, 0, "strip", false);
    },
    items.length > 0
  );

  const filtering = query !== "" || category !== ALL || kind !== "all";
  const reset = () => {
    setQuery("");
    setCategory(ALL);
    setKind("all");
  };
  const tabs = [
    { id: "all" as const, label: t("filters.all"), count: found.length },
    { id: "gallery" as const, label: t("filters.photos"), count: series.length },
    { id: "videos" as const, label: t("filters.videos"), count: videos.length },
  ];
  const sectionTitle = "font-serif text-4xl font-semibold leading-none tracking-[-0.025em] text-foreground lg:text-7xl";
  const button =
    "inline-flex min-h-12 items-center border border-foreground/30 px-6 text-base font-medium text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:focus-visible:outline-[#86EFAC]";

  return (
    <>
      <ContactSheet
        items={items}
        firstId={firstId}
        photoCount={totals.photos}
        seriesCount={totals.series}
        videoCount={totals.videos}
        chosen={chosen}
        onOpen={(item) => open(item, 0, "sheet")}
      />

      <div id="mediatheque" className="scroll-mt-20">
        {/* Chercher, filtrer, trier */}
        <search aria-label={t("filters.label")} className={`block ${PAD}`}>
          <div className="grid gap-x-8 gap-y-5 border-t border-foreground/20 pt-6 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
            <div role="group" aria-label={t("filters.kind")} className="flex gap-6 sm:col-span-2 lg:col-span-4">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={kind === tab.id}
                  onClick={() => setKind(tab.id)}
                  className={`h-12 border-b-2 text-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:focus-visible:outline-[#86EFAC] ${
                    kind === tab.id ? "border-primary font-semibold text-foreground dark:border-[#86EFAC]" : "border-transparent text-foreground/75 hover:text-foreground"
                  }`}
                >
                  {tab.label} <span className="tabular-nums">{tab.count}</span>
                </button>
              ))}
            </div>
            <label className="relative block sm:col-span-2 lg:col-span-4">
              <span className="sr-only">{t("filters.search")}</span>
              <Search aria-hidden size={18} className="absolute left-0 top-[15px] text-foreground/70" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("filters.search")}
                className={`${field} pl-8 pr-11 [&::-webkit-search-cancel-button]:hidden`}
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label={t("filters.clear_search")} className="absolute right-0 top-0.5 flex h-11 w-11 items-center justify-center text-foreground focus-visible:outline-2 focus-visible:outline-primary">
                  <X size={18} />
                </button>
              )}
            </label>
            <label className="block lg:col-span-2">
              <span className="sr-only">{t("filters.category")}</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
                <option value={ALL}>{t("filters.allCategories")}</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {categoryLabel(c, t)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block lg:col-span-2">
              <span className="sr-only">{t("filters.sort")}</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={field}>
                {(["default", "recent", "oldest", "title"] as const).map((v) => (
                  <option key={v} value={v}>
                    {t(`filters.sort_${v}`)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p role="status" className={filtering ? "mt-5 text-base text-foreground/80" : "sr-only"}>
            {found.length === 0 ? t("filters.none") : t("filters.results", { count: found.length })}{" "}
            {filtering && (
              <button type="button" onClick={reset} className={`${TEXT_LINK} ml-3 text-foreground`}>
                {t("filters.reset")}
              </button>
            )}
          </p>
        </search>

        {/* Photos. La section garde toujours sa place : le menu y mène. */}
        <section id="media-gallery" aria-labelledby="media-gallery-title" className="scroll-mt-24 pt-20 lg:pt-28">
          <div className={PAD}>
            <h2 id="media-gallery-title" className={sectionTitle}>{t("gallery.title")}</h2>
            {kind === "videos" ? (
              <button type="button" onClick={() => setKind("all")} className={`${button} mt-6`}>
                {t("gallery.show", { count: series.length })}
              </button>
            ) : series.length === 0 ? (
              <p className="mt-5 text-lg text-foreground/75">{t(totals.series === 0 ? "gallery.empty" : "filters.none")}</p>
            ) : null}
          </div>
          {kind !== "videos" && (
            <div className="mt-14 space-y-24 lg:mt-20 lg:space-y-40">
              {series.slice(0, seriesShown).map((m, i) => (
                <Series key={m.id} item={m} flip={m.files.length <= 5 && i % 2 === 1} chosen={chosen} onOpen={(file) => open(m, file, "strip")} />
              ))}
            </div>
          )}
          {kind !== "videos" && series.length > seriesShown && (
            <p className={`mt-16 ${PAD}`}>
              <button type="button" onClick={() => setSeriesShown((n) => n + STEP)} className={button}>
                {t("gallery.more", { count: Math.min(STEP, series.length - seriesShown) })}
              </button>
            </p>
          )}
        </section>

        {/* Vidéos */}
        <section id="media-videos" aria-labelledby="media-videos-title" className="scroll-mt-24 pb-28 pt-28 lg:pb-40 lg:pt-44">
          <div className={`mb-10 lg:mb-16 ${PAD}`}>
            <h2 id="media-videos-title" className={sectionTitle}>{t("video.title")}</h2>
            {kind === "gallery" ? (
              <button type="button" onClick={() => setKind("all")} className={`${button} mt-6`}>
                {t("video.show", { count: videos.length })}
              </button>
            ) : videos.length === 0 ? (
              <p className="mt-5 text-lg text-foreground/75">{t(totals.videos === 0 ? "video.empty" : "filters.none")}</p>
            ) : null}
          </div>
          {kind !== "gallery" && <VideoShots items={videos} visible={videosShown} chosen={chosen} onOpen={(m) => open(m, 0, "strip")} />}
          {kind !== "gallery" && videos.length > videosShown && (
            <p className={`mt-14 ${PAD}`}>
              <button type="button" onClick={() => setVideosShown((n) => n + STEP)} className={button}>
                {t("video.more", { count: Math.min(STEP, videos.length - videosShown) })}
              </button>
            </p>
          )}
        </section>
      </div>

      <MediaLightbox
        isOpen={current !== null}
        media={current}
        onClose={() => setViewer(null)}
        onNext={viewer && viewer.list.length > 1 ? () => step(1) : undefined}
        onPrev={viewer && viewer.list.length > 1 ? () => step(-1) : undefined}
        position={viewer ? { index: viewer.index + 1, total: viewer.list.length } : undefined}
        initialFile={viewer?.file ?? 0}
        onFileChange={onFileChange}
        playOnOpen={viewer?.clicked ?? false}
      />
    </>
  );
}
