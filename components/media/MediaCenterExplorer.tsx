"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { m as motion } from "framer-motion";
import { Image as ImageIcon, LayoutGrid, ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import MediaCard from "./MediaCard";
import MediaLightbox from "./MediaLightbox";
import MediaPreview from "./MediaPreview";
import { useMediaDeepLink } from "./useMediaDeepLink";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { MediaItem } from "@/lib/mediatheque/types";

type FilterType = "all" | "gallery" | "videos";

interface MediaCenterExplorerProps {
  media: MediaItem[];
}

const ALL = "all";
const EASE = [0.16, 1, 0.3, 1] as const;

/** Rythme de la mosaïque : une grande case, une haute, une large, puis des cases simples. */
const MOSAIC = [
  "col-span-2 row-span-2",
  "",
  "",
  "",
  "",
  "row-span-2",
  "",
  "col-span-2",
  "",
  "",
];

function Pagination({
  page,
  setPage,
  totalPages,
}: {
  page: number;
  setPage: (p: number) => void;
  totalPages: number;
}) {
  const t = useTranslations("MediaCenter.explorer");
  if (totalPages <= 1) return null;
  const btn =
    "flex items-center gap-2 rounded-full border border-border/60 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground transition-all hover:border-primary/40 hover:text-primary disabled:pointer-events-none disabled:opacity-25";
  return (
    <nav aria-label={t("page", { page, total: totalPages })} className="mt-14 flex flex-col items-center gap-5 border-t border-border/40 pt-8">
      <div className="flex items-center gap-3">
        <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} className={btn}>
          <ChevronLeft size={14} /> <span className="hidden sm:inline">{t("prev")}</span>
        </button>
        <div className="flex flex-wrap justify-center gap-1.5">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-current={page === i + 1 ? "page" : undefined}
              onClick={() => setPage(i + 1)}
              className={`h-10 w-10 rounded-full text-[11px] font-bold transition-all duration-300 ${
                page === i + 1
                  ? "scale-105 bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <button type="button" disabled={page === totalPages} onClick={() => setPage(page + 1)} className={btn}>
          <span className="hidden sm:inline">{t("next")}</span> <ChevronRight size={14} />
        </button>
      </div>
      <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground/70">
        {t("page", { page, total: totalPages })}
      </p>
    </nav>
  );
}

function SectionTitle({ title, narrative }: { title: string; narrative: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: EASE }}
      className="mb-12 flex flex-col items-center space-y-4 text-center md:mb-16"
    >
      <h2 className="font-serif text-3xl font-black md:text-5xl">{title}</h2>
      <div className="h-1 w-12 rounded-full bg-primary/40" />
      <p className="max-w-xl text-xs font-bold uppercase tracking-[0.25em] text-muted-foreground">{narrative}</p>
    </motion.div>
  );
}

/** Reportage mis en avant : grand aperçu, titre et appel à la lecture. */
function FeaturedVideo({ item, onOpen }: { item: MediaItem; onOpen: () => void }) {
  const t = useTranslations("MediaCenter.explorer");
  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, ease: EASE }}
      className="group mb-8 grid overflow-hidden rounded-3xl border border-border/60 bg-card shadow-xl shadow-black/5 lg:mb-10 lg:grid-cols-5"
    >
      <button
        type="button"
        onClick={onOpen}
        data-media-id={item.id}
        aria-label={`${t("watch")} : ${item.title}`}
        className="relative block aspect-video overflow-hidden bg-black text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary lg:col-span-3 lg:aspect-auto lg:min-h-[360px]"
      >
        <div className="absolute inset-0 transition-transform duration-[1200ms] ease-out group-hover:scale-105">
          <MediaPreview
            url={item.url}
            thumbnailUrl={item.thumbnailUrl}
            coverImageUrl={item.coverImageUrl}
            title={item.title}
            sizes="(max-width: 1024px) 100vw, 60vw"
            showPlayIcon={false}
          />
        </div>
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-white/30 bg-black/50 shadow-2xl backdrop-blur-sm transition-transform duration-500 group-hover:scale-110">
            <Play size={32} className="ml-1 fill-white text-white" />
          </span>
        </span>
      </button>

      <div className="flex flex-col justify-center gap-5 p-7 lg:col-span-2 lg:p-10">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-primary">
          {t("featured")}
        </span>
        <h3 className="font-serif text-2xl font-black leading-tight tracking-tight text-foreground md:text-3xl">{item.title}</h3>
        {item.description && (
          <p className="line-clamp-4 text-sm font-light leading-relaxed text-muted-foreground md:text-base">{item.description}</p>
        )}
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70">{item.category}</p>
        <button
          type="button"
          onClick={onOpen}
          className="mt-2 inline-flex w-fit items-center gap-2 rounded-full bg-primary px-6 py-3 text-[11px] font-bold uppercase tracking-[0.15em] text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5"
        >
          <Play size={14} className="fill-current" /> {t("watch")}
        </button>
      </div>
    </motion.article>
  );
}

export default function MediaCenterExplorer({ media }: MediaCenterExplorerProps) {
  const t = useTranslations("MediaCenter");

  const [filter, setFilter] = useState<FilterType>("all");
  const [category, setCategory] = useState<string>(ALL);
  const [itemsPerPage, setItemsPerPage] = useState("12");
  const [videoPage, setVideoPage] = useState(1);
  const [galleryPage, setGalleryPage] = useState(1);
  const [lightboxList, setLightboxList] = useState<MediaItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const ITEMS_PER_PAGE = parseInt(itemsPerPage);

  // Type robuste : champ explicite d'abord, puis indices d'URL, puis fichiers.
  const normalizedMedia = useMemo<MediaItem[]>(
    () =>
      media.map((m, i) => {
        const resolvedType: "VIDEO" | "IMAGE" = ((): "VIDEO" | "IMAGE" => {
          if (m.type === "VIDEO" || m.type === "IMAGE") return m.type;
          if (
            m.url?.includes("youtube") ||
            m.url?.includes("youtu.be") ||
            m.url?.includes("vimeo") ||
            m.url?.match(/\.(mp4|mov|webm|ogg|mkv)$/i)
          )
            return "VIDEO";
          if (m.files?.some((f) => f.fileType === "VIDEO")) return "VIDEO";
          return "IMAGE";
        })();

        return {
          ...m,
          id: m.id || `m-${i}`,
          type: resolvedType,
          title: m.title || `Media #${i + 1}`,
          category: m.category || "General",
          coverImageUrl: m.coverImageUrl,
        } as MediaItem;
      }),
    [media]
  );

  const categories = useMemo(
    () => Array.from(new Set(normalizedMedia.map((m) => m.category))).sort((a, b) => a.localeCompare(b)),
    [normalizedMedia]
  );

  const inCategory = useCallback(
    (m: MediaItem) => category === ALL || m.category === category,
    [category]
  );

  const videoReports = useMemo(
    () => normalizedMedia.filter((m) => m.type === "VIDEO" && inCategory(m)),
    [normalizedMedia, inCategory]
  );
  const galleryImagesOnly = useMemo(
    () => normalizedMedia.filter((m) => m.type === "IMAGE" && inCategory(m)),
    [normalizedMedia, inCategory]
  );

  // Le premier reportage est présenté en grand ; la grille et la pagination portent les suivants.
  const featuredVideo = videoReports[0] ?? null;
  const otherVideos = useMemo(() => videoReports.slice(1), [videoReports]);

  const videoTotalPages = Math.ceil(otherVideos.length / ITEMS_PER_PAGE);
  const galleryTotalPages = Math.ceil(galleryImagesOnly.length / ITEMS_PER_PAGE);

  const paginatedVideos = useMemo(() => {
    const start = (videoPage - 1) * ITEMS_PER_PAGE;
    return otherVideos.slice(start, start + ITEMS_PER_PAGE);
  }, [otherVideos, videoPage, ITEMS_PER_PAGE]);

  const paginatedGallery = useMemo(() => {
    const start = (galleryPage - 1) * ITEMS_PER_PAGE;
    return galleryImagesOnly.slice(start, start + ITEMS_PER_PAGE);
  }, [galleryImagesOnly, galleryPage, ITEMS_PER_PAGE]);

  const openList = (list: MediaItem[], item: MediaItem) => {
    setLightboxList(list);
    setLightboxIndex(list.findIndex((m) => m.id === item.id));
  };

  // Changer de page ramène en haut de la section concernée.
  const goToPage = (section: "videos" | "gallery", page: number) => {
    if (section === "videos") setVideoPage(page);
    else setGalleryPage(page);
    document.getElementById(`media-${section}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // ─── Lien public et direct : ?media=<id> ouvre le média correspondant ───
  const openedId = lightboxIndex !== null ? lightboxList[lightboxIndex]?.id ?? null : null;

  useMediaDeepLink(
    openedId,
    (id) => {
      const target = normalizedMedia.find((m) => String(m.id) === id);
      if (!target) return;
      // Un média caché par le filtre de catégorie doit rester ouvrable par son lien.
      setCategory(ALL);
      const all = normalizedMedia.filter((m) => m.type === target.type);
      const index = all.findIndex((m) => m.id === target.id);
      if (index === -1) return;
      setLightboxList(all);
      setLightboxIndex(index);
      if (target.type === "VIDEO") setVideoPage(Math.max(1, Math.floor((index - 1) / ITEMS_PER_PAGE) + 1));
      else setGalleryPage(Math.floor(index / ITEMS_PER_PAGE) + 1);
    },
    normalizedMedia.length > 0
  );

  // Verrouille le défilement de la page pendant que la visionneuse est ouverte.
  useEffect(() => {
    document.body.style.overflow = lightboxIndex !== null ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxIndex]);

  // Les cartes de chiffres du hero demandent un filtre : on l'applique puis on y descend.
  useEffect(() => {
    const onFilter = (e: Event) => {
      const target = (e as CustomEvent<FilterType>).detail;
      setFilter(target);
      setCategory(ALL);
      setVideoPage(1);
      setGalleryPage(1);
      const id = target === "videos" ? "media-videos" : target === "gallery" ? "media-gallery" : "mediatheque";
      // Laisse React afficher la section avant de défiler vers elle.
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    };
    window.addEventListener("mediacenter:filter", onFilter);
    return () => window.removeEventListener("mediacenter:filter", onFilter);
  }, []);

  const resetPages = () => {
    setVideoPage(1);
    setGalleryPage(1);
  };

  const pills = [
    { id: "all" as const, label: t("filters.all"), icon: LayoutGrid, count: videoReports.length + galleryImagesOnly.length },
    { id: "videos" as const, label: t("filters.videos"), icon: Play, count: videoReports.length },
    { id: "gallery" as const, label: t("filters.photos"), icon: ImageIcon, count: galleryImagesOnly.length },
  ];

  const showVideos = filter === "all" || filter === "videos";
  const showGallery = filter === "all" || filter === "gallery";
  const nothing = videoReports.length + galleryImagesOnly.length === 0;

  return (
    <div id="mediatheque" className="scroll-mt-24 space-y-20 md:space-y-28">
      {/* BARRE DE FILTRES : reste visible pendant le défilement */}
      <div className="z-40 mx-auto w-full max-w-5xl px-4 lg:sticky lg:top-24">
        <div className="flex flex-col items-stretch gap-3 rounded-3xl border border-border/60 bg-background/85 px-3 py-3 shadow-xl shadow-black/10 backdrop-blur-xl dark:border-white/10 dark:bg-card/80 lg:flex-row lg:items-center lg:justify-between lg:rounded-full lg:px-5">
          <div role="tablist" aria-label={t("hero.title")} className="flex items-center justify-between gap-1 rounded-full border border-border/40 bg-muted/40 p-1 lg:justify-start">
            {pills.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                data-filter-tab={item.id}
                aria-selected={filter === item.id}
                onClick={() => {
                  setFilter(item.id);
                  resetPages();
                }}
                className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2.5 text-[10px] font-bold uppercase tracking-wider transition-colors duration-300 sm:gap-2 sm:px-3 lg:flex-none lg:px-5 ${
                  filter === item.id ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {filter === item.id && (
                  <motion.span
                    layoutId="activeFilter"
                    className="absolute inset-0 z-0 rounded-full bg-primary"
                    transition={{ type: "spring", bounce: 0, duration: 0.6 }}
                  />
                )}
                <item.icon size={14} className="relative z-10" />
                <span className="relative z-10">{item.label}</span>
                <span
                  className={`relative z-10 rounded-full px-1.5 text-[9px] ${
                    filter === item.id ? "bg-white/20" : "bg-foreground/5"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Select
              value={category}
              onValueChange={(v) => {
                setCategory(v);
                resetPages();
              }}
            >
              <SelectTrigger
                aria-label={t("filters.category")}
                className="h-11 min-w-0 flex-1 rounded-full border-border/40 bg-background/60 text-[10px] font-bold uppercase tracking-widest focus:ring-0 lg:w-56 lg:flex-none"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border/40 bg-card/95 backdrop-blur-xl">
                <SelectItem value={ALL} className="text-[10px] font-bold uppercase tracking-widest">
                  {t("filters.allCategories")}
                </SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c} value={c} className="text-[10px] font-bold uppercase tracking-widest">
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={itemsPerPage}
              onValueChange={(v) => {
                setItemsPerPage(v);
                resetPages();
              }}
            >
              <SelectTrigger
                aria-label={t("explorer.itemsPerPage")}
                className="h-11 w-20 rounded-full border-border/40 bg-background/60 text-[10px] font-bold uppercase tracking-widest focus:ring-0"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border/40 bg-card/95 backdrop-blur-xl">
                {["6", "12", "24", "48"].map((val) => (
                  <SelectItem key={val} value={val} className="text-[10px] font-bold uppercase tracking-widest">
                    {val}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {nothing && (
        <p className="py-10 text-center font-serif italic text-muted-foreground">{t("explorer.empty_filtered")}</p>
      )}

      {/* REPORTAGES VIDÉO */}
      {showVideos && (videoReports.length > 0 || category === ALL) && (
        <section id="media-videos" className="container mx-auto scroll-mt-40 px-6">
          <SectionTitle
            title={t("explorer.videos_title")}
            narrative={t("explorer.narrative_videos", { count: videoReports.length })}
          />

          {featuredVideo && videoPage === 1 && (
            <FeaturedVideo item={featuredVideo} onOpen={() => openList(videoReports, featuredVideo)} />
          )}

          <div key={`v-${videoPage}-${itemsPerPage}-${category}`} className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {paginatedVideos.map((item, idx) => (
              <MediaCard key={item.id} media={item} shape="video" index={idx} onClick={() => openList(videoReports, item)} />
            ))}
          </div>
          {videoReports.length === 0 && (
            <p className="py-20 text-center font-serif italic text-muted-foreground">{t("explorer.empty_videos")}</p>
          )}
          <Pagination page={videoPage} setPage={(p) => goToPage("videos", p)} totalPages={videoTotalPages} />
        </section>
      )}

      {/* SÉPARATEUR */}
      {filter === "all" && videoReports.length > 0 && galleryImagesOnly.length > 0 && (
        <div className="container mx-auto px-6" aria-hidden="true">
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-x-0 border-t border-border/50" />
            <span className="relative bg-background px-6">
              <ImageIcon className="h-6 w-6 text-primary/40" />
            </span>
          </div>
        </div>
      )}

      {/* GALERIE EN MOSAÏQUE */}
      {showGallery && (galleryImagesOnly.length > 0 || category === ALL) && (
        <section id="media-gallery" className="container mx-auto scroll-mt-40 px-6 pb-16">
          <SectionTitle
            title={t("explorer.gallery_title")}
            narrative={t("explorer.narrative_gallery", { count: galleryImagesOnly.length })}
          />

          <div
            key={`g-${galleryPage}-${itemsPerPage}-${category}`}
            className="grid auto-rows-[150px] grid-flow-dense grid-cols-2 gap-3 sm:auto-rows-[200px] md:grid-cols-3 lg:auto-rows-[230px] lg:grid-cols-4 lg:gap-5"
          >
            {paginatedGallery.map((item, idx) => (
              <div key={item.id} className={MOSAIC[idx % MOSAIC.length]}>
                <MediaCard media={item} shape="fill" index={idx} onClick={() => openList(galleryImagesOnly, item)} />
              </div>
            ))}
          </div>
          {galleryImagesOnly.length === 0 && (
            <p className="py-20 text-center font-serif italic text-muted-foreground">{t("explorer.empty_gallery")}</p>
          )}
          <Pagination page={galleryPage} setPage={(p) => goToPage("gallery", p)} totalPages={galleryTotalPages} />
        </section>
      )}

      {/* VISIONNEUSE */}
      <MediaLightbox
        isOpen={lightboxIndex !== null && lightboxList.length > 0}
        onClose={() => setLightboxIndex(null)}
        position={lightboxIndex !== null ? { index: lightboxIndex + 1, total: lightboxList.length } : undefined}
        media={lightboxIndex !== null && lightboxList.length > 0 ? lightboxList[lightboxIndex] : null}
        onNext={() => setLightboxIndex((prev) => (prev !== null ? (prev + 1) % lightboxList.length : null))}
        onPrev={() =>
          setLightboxIndex((prev) => (prev !== null ? (prev - 1 + lightboxList.length) % lightboxList.length : null))
        }
      />
    </div>
  );
}
