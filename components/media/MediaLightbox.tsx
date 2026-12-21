"use client";

import React from "react";
import { createPortal } from "react-dom";
import { animate, m as motion } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Play, Film, Images, Link2, Check, Share2 } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import type { MediaItem } from "@/lib/mediatheque/types";
import { getVideoPreviewSource } from "@/lib/media-preview";
import { buildMediaShareUrl } from "./useMediaDeepLink";

// ─── Helpers ────────────────────────────────────────────────────────────────

function getEmbedUrl(url: string): string | null {
  if (url.includes("youtube.com/watch")) {
    try {
      const videoId = new URL(url).searchParams.get("v");
      return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1` : null;
    } catch {
      return null;
    }
  }
  if (url.includes("youtu.be/")) {
    const videoId = url.split("youtu.be/")[1]?.split("?")[0];
    return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1` : null;
  }
  if (url.includes("youtube.com/shorts/")) {
    const videoId = url.split("/shorts/")[1]?.split("?")[0];
    return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1` : null;
  }
  if (url.includes("vimeo.com/")) {
    const videoId = url.split("vimeo.com/")[1]?.split("?")[0];
    return videoId ? `https://player.vimeo.com/video/${videoId}?autoplay=1` : null;
  }
  return null;
}

/** Image d'affiche d'un média : la photo elle-même, ou l'aperçu d'une vidéo. */
function coverOf(media: MediaItem, fileUrl?: string): string | null {
  if (media.type !== "VIDEO") return fileUrl || media.thumbnailUrl || media.url || null;
  const source = getVideoPreviewSource({
    url: media.url,
    thumbnailUrl: media.thumbnailUrl,
    coverImageUrl: media.coverImageUrl,
  });
  return source.kind === "image" ? source.src : media.coverImageUrl || media.thumbnailUrl || null;
}

/** Position à l'écran de la carte d'où vient le média (null si elle n'est pas visible). */
function originRectOf(id: string): DOMRect | null {
  const el = document.querySelector(`[data-media-id="${CSS.escape(String(id))}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const visible = r.width > 40 && r.height > 40 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  return visible ? r : null;
}

const EASE = [0.16, 1, 0.3, 1] as const;
const noopSubscribe = () => () => {};
const LONG_DESCRIPTION = 190;

// ─── Types ───────────────────────────────────────────────────────────────────

interface MediaLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  media: MediaItem | null;
  onNext?: () => void;
  onPrev?: () => void;
  /** Rang du média dans la liste parcourue, pour afficher « 3 / 12 ». */
  position?: { index: number; total: number };
}

// ─── Composant ───────────────────────────────────────────────────────────────

export default function MediaLightbox({ isOpen, onClose, media, onNext, onPrev, position }: MediaLightboxProps) {
  // Le portail n'existe que dans le navigateur.
  const mounted = React.useSyncExternalStore(noopSubscribe, () => true, () => false);
  if (!mounted || !isOpen || !media) return null;
  return createPortal(
    <Viewer media={media} onClose={onClose} onNext={onNext} onPrev={onPrev} position={position} />,
    document.body
  );
}

/**
 * Cadre de la visionneuse et chorégraphie d'ouverture / de fermeture.
 *
 * Ouverture : une copie de la vignette quitte la carte, glisse jusqu'au centre,
 * puis le cadre se déploie autour d'elle. Fermeture : le trajet inverse.
 * Sans carte visible (lien direct) ou avec « réduire les animations », un
 * simple fondu remplace le trajet.
 */
function Viewer({
  media,
  onClose,
  onNext,
  onPrev,
  position,
}: Pick<MediaLightboxProps, "media" | "onClose" | "onNext" | "onPrev" | "position"> & { media: MediaItem }) {
  const t = useTranslations("MediaCenter.modal");
  const overlayRef = React.useRef<HTMLDivElement>(null);
  const frameRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const flyerRef = React.useRef<HTMLDivElement>(null);
  const closing = React.useRef(false);
  const mediaRef = React.useRef(media);
  React.useEffect(() => {
    mediaRef.current = media;
  });

  const flyerSrc = coverOf(media);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Ouverture
  React.useLayoutEffect(() => {
    const overlay = overlayRef.current;
    const frame = frameRef.current;
    const content = contentRef.current;
    const flyer = flyerRef.current;
    if (!overlay || !frame || !content || !flyer) return;

    animate(overlay, { opacity: [0, 1] }, { duration: 0.35 });
    const origin = originRectOf(mediaRef.current.id);

    if (!origin || reduced() || !coverOf(mediaRef.current)) {
      animate(frame, { opacity: [0, 1], scale: [0.96, 1], y: [18, 0] }, { duration: 0.45, ease: EASE });
      animate(content, { opacity: [0, 1] }, { duration: 0.4, delay: 0.1 });
      return;
    }

    const f = frame.getBoundingClientRect();
    const cx = f.left + f.width / 2;
    const cy = f.top + f.height / 2;
    const { left, top, width, height } = origin;
    const sx = width / f.width;
    const sy = height / f.height;

    Object.assign(flyer.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`, display: "block" });
    animate(flyer, { opacity: [1, 1], x: [0, 0], y: [0, 0] }, { duration: 0 });
    animate(frame, { scaleX: sx, scaleY: sy, opacity: 0 }, { duration: 0 });
    animate(content, { opacity: 0 }, { duration: 0 });

    (async () => {
      // 1. La vignette glisse jusqu'au centre de l'écran.
      await animate(flyer, { x: cx - width / 2 - left, y: cy - height / 2 - top }, { duration: 0.55, ease: EASE });
      // 2. Le cadre se déploie autour d'elle, puis le contenu apparaît.
      animate(frame, { opacity: 1 }, { duration: 0.12 });
      animate(flyer, { opacity: 0 }, { duration: 0.4, delay: 0.25 });
      animate(content, { opacity: 1 }, { duration: 0.45, delay: 0.32 });
      await animate(frame, { scaleX: 1, scaleY: 1 }, { duration: 0.65, ease: EASE });
      flyer.style.display = "none";
    })();
  }, []);

  const requestClose = React.useCallback(async () => {
    if (closing.current) return;
    closing.current = true;
    const overlay = overlayRef.current;
    const frame = frameRef.current;
    const content = contentRef.current;
    const flyer = flyerRef.current;
    if (!overlay || !frame || !content || !flyer) {
      onClose();
      return;
    }
    const origin = originRectOf(mediaRef.current.id);

    if (!origin || reduced() || !coverOf(mediaRef.current)) {
      await Promise.all([
        animate(frame, { opacity: 0, scale: 0.97, y: 10 }, { duration: 0.28, ease: EASE }),
        animate(overlay, { opacity: 0 }, { duration: 0.32 }),
      ]);
      onClose();
      return;
    }

    const f = frame.getBoundingClientRect();
    const cx = f.left + f.width / 2;
    const cy = f.top + f.height / 2;
    const { left, top, width, height } = origin;
    Object.assign(flyer.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`, display: "block" });
    animate(flyer, { x: cx - width / 2 - left, y: cy - height / 2 - top, opacity: 0 }, { duration: 0 });

    // 1. Le contenu s'efface et le cadre se replie sur la taille de la vignette.
    animate(content, { opacity: 0 }, { duration: 0.22 });
    animate(flyer, { opacity: 1 }, { duration: 0.3, delay: 0.2 });
    await animate(frame, { scaleX: width / f.width, scaleY: height / f.height }, { duration: 0.55, ease: EASE });
    animate(frame, { opacity: 0 }, { duration: 0.08 });
    // 2. La vignette retourne à sa place dans la grille.
    await Promise.all([
      animate(flyer, { x: 0, y: 0 }, { duration: 0.55, ease: EASE }),
      animate(overlay, { opacity: 0 }, { duration: 0.5, delay: 0.1 }),
    ]);
    onClose();
  }, [onClose]);

  return (
    <>
      <div
        ref={overlayRef}
        style={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 px-3 pb-4 pt-[4.5rem] backdrop-blur-2xl sm:pb-6"
        onClick={(e) => {
          if (e.target === e.currentTarget) requestClose();
        }}
      >
        {/* Fermer : au centre, au-dessus du cadre, dans le flou */}
        <button
          type="button"
          onClick={requestClose}
          aria-label={t("close")}
          className="absolute left-1/2 top-4 z-30 flex h-11 -translate-x-1/2 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-[10px] font-bold uppercase tracking-[0.2em] text-white shadow-lg shadow-black/30 backdrop-blur-xl transition-all hover:scale-105 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X size={16} /> {t("close")}
        </button>

        <div
          ref={frameRef}
          role="dialog"
          aria-modal="true"
          aria-label={media.title}
          style={{ opacity: 0 }}
          className="relative h-full max-h-[680px] w-full max-w-[940px] overflow-hidden rounded-3xl border border-white/10 bg-card shadow-2xl shadow-black/60"
        >
          <div ref={contentRef} className="absolute inset-0 flex flex-col lg:flex-row">
            <Content key={media.id} media={media} onClose={requestClose} onNext={onNext} onPrev={onPrev} position={position} />
          </div>
        </div>
      </div>

      {/* Vignette qui voyage entre la grille et le centre */}
      <div
        ref={flyerRef}
        aria-hidden
        style={{ display: "none" }}
        className="pointer-events-none fixed z-[10001] overflow-hidden rounded-2xl shadow-2xl shadow-black/50"
      >
        {flyerSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={flyerSrc} alt="" className="h-full w-full object-cover" />
        )}
      </div>
    </>
  );
}

function Content({
  media,
  onClose,
  onNext,
  onPrev,
  position,
}: Pick<MediaLightboxProps, "onNext" | "onPrev" | "position"> & { media: MediaItem; onClose: () => void }) {
  const t = useTranslations("MediaCenter.modal");
  const locale = useLocale();
  const [fileIndex, setFileIndex] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [expanded, setExpanded] = React.useState(false);

  const files =
    media.files && media.files.length > 0 ? media.files : [{ url: media.url, fileType: media.type }];
  const currentFile = files[Math.min(fileIndex, files.length - 1)];
  const isVideo = media.type === "VIDEO";
  const isAlbum = files.length > 1;
  const embedUrl = isVideo ? getEmbedUrl(media.url) : null;
  const shareUrl = buildMediaShareUrl(locale, media.id);
  const cover = React.useMemo(() => coverOf(media, currentFile.url), [media, currentFile.url]);
  const longText = (media.description?.length ?? 0) > LONG_DESCRIPTION;

  const goFile = (dir: 1 | -1) => {
    setFileIndex((i) => (i + dir + files.length) % files.length);
    setIsPlaying(false);
  };
  // Dans un album, les flèches parcourent d'abord les fichiers, puis passent au média suivant.
  const next = () => (isAlbum ? goFile(1) : onNext?.());
  const prev = () => (isAlbum ? goFile(-1) : onPrev?.());

  // Raccourcis clavier : l'écouteur lit toujours les dernières fonctions.
  const keyHandler = React.useRef<(e: KeyboardEvent) => void>(() => {});
  React.useEffect(() => {
    keyHandler.current = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
  });
  React.useEffect(() => {
    const listener = (e: KeyboardEvent) => keyHandler.current(e);
    window.addEventListener("keydown", listener);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", listener);
      document.body.style.overflow = "";
    };
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Presse-papiers refusé : le champ affiché permet la sélection manuelle.
      const field = document.getElementById(`media-share-${media.id}`);
      if (field instanceof HTMLInputElement) field.select();
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleNativeShare = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({ title: media.title, url: shareUrl });
    } catch {
      // Partage annulé : rien à signaler.
    }
  };

  const badge = isVideo ? t("badge_video") : isAlbum ? `${t("badge_album")} · ${fileIndex + 1}/${files.length}` : t("badge_photo");
  const canNavigate = isAlbum || !!onNext || !!onPrev;
  const stageBtn =
    "flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";
  const panelBtn =
    "flex h-8 w-8 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

  return (
    <>
      {/* ═══ SCÈNE : média centré, fond flou tiré de lui-même ═══ */}
      <div className="relative flex h-[46%] shrink-0 items-center justify-center overflow-hidden bg-[#07110B] lg:h-auto lg:flex-1">
        {cover && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cover}
              alt=""
              aria-hidden
              className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-70 blur-3xl saturate-150"
            />
            <div aria-hidden className="absolute inset-0 bg-black/35" />
          </>
        )}

        <span className="absolute left-4 top-4 z-20 flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-white backdrop-blur-md">
          {isVideo ? <Film size={11} /> : <Images size={11} />}
          {badge}
        </span>

        <motion.div
          key={`${currentFile.url}-${isPlaying}`}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="relative z-10 flex h-full w-full items-center justify-center p-4 pt-14 sm:px-14 lg:pt-14"
        >
          {isVideo && embedUrl ? (
            <div className="[container-type:size] flex h-full w-full items-center justify-center">
              <iframe
                src={embedUrl}
                className="aspect-video w-[min(100cqw,calc(100cqh*16/9))] rounded-xl bg-black shadow-2xl shadow-black/50"
                allowFullScreen
                allow="autoplay; encrypted-media; picture-in-picture"
                title={media.title}
              />
            </div>
          ) : isVideo && isPlaying ? (
            <video src={media.url} controls autoPlay className="max-h-full max-w-full rounded-xl bg-black shadow-2xl shadow-black/50" />
          ) : isVideo ? (
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              aria-label={t("play")}
              className="group relative flex max-h-full max-w-full items-center justify-center overflow-hidden rounded-xl shadow-2xl shadow-black/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover} alt={media.title} className="max-h-full max-w-full object-contain" />
              )}
              <span className="absolute inset-0 bg-black/30" />
              <span className="absolute flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/40 bg-black/50 backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                <Play size={28} className="ml-1 fill-white text-white" />
              </span>
            </button>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={currentFile.url} alt={media.title} className="max-h-full max-w-full rounded-lg object-contain shadow-2xl shadow-black/50" />
          )}
        </motion.div>

        {canNavigate && (
          <>
            <button type="button" onClick={prev} aria-label={isAlbum ? t("prev_file") : t("prev")} className={`${stageBtn} absolute left-3 top-1/2 z-20 -translate-y-1/2`}>
              <ChevronLeft size={20} />
            </button>
            <button type="button" onClick={next} aria-label={isAlbum ? t("next_file") : t("next")} className={`${stageBtn} absolute right-3 top-1/2 z-20 -translate-y-1/2`}>
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      {/* ═══ PANNEAU : tient sans défilement dans le cas courant ═══ */}
      <aside className="flex min-h-0 flex-1 flex-col bg-card lg:w-[300px] lg:flex-none lg:border-l lg:border-border/60">
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-5 pb-3 pt-5 lg:px-6 lg:pt-6">
          <div className="flex items-center justify-between gap-3">
            <span className="truncate rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-primary">
              {media.category}
            </span>
            {position && position.total > 1 && (
              <span className="flex shrink-0 items-center gap-1.5">
                <button type="button" onClick={() => onPrev?.()} aria-label={t("prev")} className={panelBtn}>
                  <ChevronLeft size={15} />
                </button>
                <span className="min-w-[3.2rem] text-center text-[11px] font-bold tabular-nums text-muted-foreground">
                  {t("counter", { index: position.index, total: position.total })}
                </span>
                <button type="button" onClick={() => onNext?.()} aria-label={t("next")} className={panelBtn}>
                  <ChevronRight size={15} />
                </button>
              </span>
            )}
          </div>

          <h2 className="font-serif text-xl font-bold leading-snug text-foreground">{media.title}</h2>

          {media.description && (
            <div>
              <p className={`text-[13px] font-light leading-relaxed text-muted-foreground ${expanded ? "" : "line-clamp-4"}`}>
                {media.description}
              </p>
              {longText && (
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  aria-expanded={expanded}
                  className="mt-1.5 text-[10px] font-bold uppercase tracking-widest text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {expanded ? t("read_less") : t("read_more")}
                </button>
              )}
            </div>
          )}

          {isVideo && isPlaying && !embedUrl && (
            <button
              type="button"
              onClick={() => setIsPlaying(false)}
              className="flex w-fit items-center gap-2 rounded-xl border border-border/60 bg-muted/50 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ChevronLeft size={13} /> {t("back_cover")}
            </button>
          )}

          {isAlbum && (
            <div className="mt-auto pt-2">
              <p className="mb-2 text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{t("album_content")}</p>
              <div className="grid grid-cols-5 gap-1.5">
                {files.map((f: { url: string; fileType: string }, i: number) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setFileIndex(i);
                      setIsPlaying(false);
                    }}
                    aria-label={t("file", { n: i + 1 })}
                    aria-current={fileIndex === i}
                    className={`relative aspect-square overflow-hidden rounded-md border-2 transition-all ${
                      fileIndex === i ? "border-primary shadow-md shadow-primary/20" : "border-transparent opacity-50 hover:opacity-90"
                    }`}
                  >
                    {f.fileType === "IMAGE" ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={f.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center bg-muted">
                        <Play size={14} className="text-muted-foreground" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Lien direct : toujours visible, jamais dans le défilement */}
        <div className="shrink-0 space-y-2 border-t border-border/60 bg-card px-5 py-4 lg:px-6">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-primary/20 bg-primary/10 px-3 py-2.5 text-[11px] font-bold uppercase tracking-widest text-primary transition-colors hover:bg-primary/20"
            >
              {copied ? <Check size={14} /> : <Link2 size={14} />}
              {copied ? t("link_copied") : t("copy_link")}
            </button>
            {typeof navigator !== "undefined" && !!navigator.share && (
              <button
                type="button"
                onClick={handleNativeShare}
                aria-label={t("share")}
                className="flex w-11 items-center justify-center rounded-xl border border-border/60 bg-muted/50 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:hidden"
              >
                <Share2 size={14} />
              </button>
            )}
          </div>
          <input
            id={`media-share-${media.id}`}
            readOnly
            value={shareUrl}
            aria-label={t("copy_link")}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full truncate rounded-lg border border-border/50 bg-muted/30 px-3 py-1.5 font-mono text-[10px] text-muted-foreground"
          />
        </div>
      </aside>
    </>
  );
}
