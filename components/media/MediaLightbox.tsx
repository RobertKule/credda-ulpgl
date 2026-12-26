"use client";

import React from "react";
import { createPortal } from "react-dom";
import { animate } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Download, Link2, Maximize, Minimize, Play, Share2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { MediaItem } from "@/lib/mediatheque/types";
import { getVideoPreviewSource, getVimeoId, getYouTubeId, isDirectVideoFile } from "@/lib/media-preview";
import Photo from "./Photo";
import { buildMediaShareUrl } from "./useMediaDeepLink";
import { categoryLabel } from "./types";

// ─── Aides ───────────────────────────────────────────────────────────────────

type ViewerFile = { url: string; fileType: string; ratio?: number };
/** `poster` et `ratio` sont fournis par la médiathèque ; l'accueil s'en passe. */
type ViewerMedia = Omit<MediaItem, "files"> & { files?: ViewerFile[]; poster?: string | null };

function getEmbedUrl(url: string): string | null {
  const youtube = getYouTubeId(url);
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&rel=0`;
  const vimeo = getVimeoId(url);
  return vimeo ? `https://player.vimeo.com/video/${vimeo}?autoplay=1` : null;
}

/** Image d'affiche d'un média : la photo elle-même, ou l'aperçu d'une vidéo. */
function coverOf(media: ViewerMedia): string | null {
  if (media.poster) return media.poster;
  if (media.type !== "VIDEO") return media.thumbnailUrl || media.url || null;
  const source = getVideoPreviewSource({ url: media.url, thumbnailUrl: media.thumbnailUrl, coverImageUrl: media.coverImageUrl });
  return source.kind === "image" ? source.src : null;
}

/** Adresse qui enregistre le fichier d'origine au lieu de l'ouvrir. */
function downloadUrl(url: string): string {
  if (!/^https:\/\/[^/]+\.supabase\.co\//.test(url)) return url;
  const name = decodeURIComponent(url.split("?")[0].split("/").pop() || "credda");
  return `${url}${url.includes("?") ? "&" : "?"}download=${encodeURIComponent(name)}`;
}

/** Position à l'écran de la vue d'où vient le média (null si elle n'est pas visible). */
function originRectOf(id: string): DOMRect | null {
  const el = document.querySelector(`[data-media-id="${CSS.escape(String(id))}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const visible = r.width > 40 && r.height > 40 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  return visible ? r : null;
}

const EASE = [0.16, 1, 0.3, 1] as const;
const noopSubscribe = () => () => {};
const FOCUSABLE = 'a[href],button:not([disabled]),input,iframe,video[controls],[tabindex]:not([tabindex="-1"])';

// ─── Types ───────────────────────────────────────────────────────────────────

interface MediaLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  media: ViewerMedia | null;
  onNext?: () => void;
  onPrev?: () => void;
  /** Rang du média dans la liste parcourue, pour afficher « 3 / 12 ». */
  position?: { index: number; total: number };
  /** Vue d'un album à montrer en premier. */
  initialFile?: number;
  onFileChange?: (file: number) => void;
  /** Lance la vidéo tout de suite : seulement quand le visiteur vient de la demander. */
  playOnOpen?: boolean;
}

// ─── Composant ───────────────────────────────────────────────────────────────

export default function MediaLightbox({ isOpen, media, ...rest }: MediaLightboxProps) {
  // Le portail n'existe que dans le navigateur.
  const mounted = React.useSyncExternalStore(noopSubscribe, () => true, () => false);
  if (!mounted || !isOpen || !media) return null;
  return createPortal(<Viewer media={media} {...rest} />, document.body);
}

/**
 * La table d'agrandissement : la photo en grand, le texte à côté, la bande dessous.
 *
 * À l'ouverture, la photo part de sa vue dans la page et grandit jusqu'à sa
 * place ; à la fermeture elle y retourne. Sans vue visible, ou avec « réduire
 * les animations », un simple fondu suffit.
 */
function Viewer({
  media,
  onClose,
  onNext,
  onPrev,
  position,
  initialFile = 0,
  onFileChange,
  playOnOpen = true,
}: Omit<MediaLightboxProps, "isOpen" | "media"> & { media: ViewerMedia }) {
  const t = useTranslations("MediaCenter");
  const locale = useLocale();
  const dialog = React.useRef<HTMLDivElement>(null);
  const backdrop = React.useRef<HTMLDivElement>(null);
  const under = React.useRef<HTMLDivElement>(null);
  const picture = React.useRef<HTMLDivElement>(null);
  const reel = React.useRef<HTMLDivElement>(null);
  const closing = React.useRef(false);
  const touch = React.useRef<number | null>(null);

  // État propre au média montré ; il repart de zéro quand on passe au suivant.
  const [shown, setShown] = React.useState({ id: media.id, file: initialFile, playing: playOnOpen && media.type === "VIDEO" });
  if (shown.id !== media.id) setShown({ id: media.id, file: 0, playing: false });
  const [copied, setCopied] = React.useState<"yes" | "manual" | null>(null);
  const [full, setFull] = React.useState(false);

  const files: ViewerFile[] = media.files && media.files.length > 0 ? media.files : [{ url: media.url, fileType: media.type }];
  const fileIndex = Math.min(shown.file, files.length - 1);
  const file = files[fileIndex];
  const isVideo = media.type === "VIDEO";
  const isAlbum = !isVideo && files.length > 1;
  const embedUrl = isVideo ? getEmbedUrl(media.url) : null;
  const cover = coverOf(media);
  const image = isVideo ? cover : file.url;
  const original = isVideo ? (isDirectVideoFile(media.url) ? media.url : null) : file.url;
  const shareUrl = buildMediaShareUrl(locale, media.id);

  React.useEffect(() => {
    onFileChange?.(fileIndex);
  }, [fileIndex, media.id, onFileChange]);

  // Dans un album, les flèches parcourent d'abord les vues, puis passent au média suivant.
  const move = (dir: 1 | -1) => {
    const to = fileIndex + dir;
    if (isAlbum && to >= 0 && to < files.length) setShown((v) => ({ ...v, file: to }));
    else if (dir === 1 && onNext) onNext();
    else if (dir === -1 && onPrev) onPrev();
    else if (isAlbum) setShown((v) => ({ ...v, file: (to + files.length) % files.length }));
  };
  const canMove = isAlbum || !!onNext || !!onPrev;

  /** Transformation qui ramène la photo sur sa vue dans la page. */
  const toOrigin = () => {
    const box = picture.current;
    const origin = originRectOf(media.id);
    if (!box || !origin || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    // Dimensions sans la transformation en cours.
    const parent = box.offsetParent?.getBoundingClientRect();
    if (!parent) return null;
    const w = box.offsetWidth;
    const h = box.offsetHeight;
    const cx = parent.left + box.offsetLeft + w / 2;
    const cy = parent.top + box.offsetTop + h / 2;
    const ratio = origin.width / origin.height;
    return {
      x: origin.left + origin.width / 2 - cx,
      y: origin.top + origin.height / 2 - cy,
      scale: origin.width / Math.min(w, h * ratio),
    };
  };

  const chrome = () => dialog.current?.querySelectorAll("[data-chrome]") ?? [];

  React.useLayoutEffect(() => {
    // La version déjà chargée dans la page tient la place de la grande, sans rien télécharger.
    const seen = document.querySelector<HTMLImageElement>(`[data-media-id="${CSS.escape(String(media.id))}"] img`)?.currentSrc;
    if (seen && under.current) under.current.style.backgroundImage = `url("${seen}")`;
    const from = toOrigin();
    if (backdrop.current) animate(backdrop.current, { opacity: [0, 1] }, { duration: 0.35 });
    animate(chrome(), { opacity: [0, 1] }, { duration: 0.35, delay: from ? 0.25 : 0 });
    if (!picture.current) return;
    if (from) animate(picture.current, { x: [from.x, 0], y: [from.y, 0], scale: [from.scale, 1] }, { duration: 0.6, ease: EASE });
    else animate(picture.current, { opacity: [0, 1] }, { duration: 0.35 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seulement à l'ouverture
  }, []);

  const close = async () => {
    if (closing.current) return;
    closing.current = true;
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
    const to = toOrigin();
    const moves = [];
    moves.push(animate(chrome(), { opacity: 0 }, { duration: 0.2 }));
    if (backdrop.current) moves.push(animate(backdrop.current, { opacity: 0 }, { duration: 0.35, delay: to ? 0.1 : 0 }));
    if (picture.current) moves.push(animate(picture.current, to ?? { opacity: 0 }, { duration: to ? 0.45 : 0.25, ease: EASE }));
    await Promise.all(moves);
    onClose();
  };

  // Page figée derrière, et focus rendu à l'élément d'origine à la fermeture.
  React.useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const { overflow, paddingRight } = document.body.style;
    const bar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (bar > 0) document.body.style.paddingRight = `${bar}px`;
    dialog.current?.focus({ preventScroll: true });
    const onFull = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFull);
    return () => {
      document.removeEventListener("fullscreenchange", onFull);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      opener?.focus({ preventScroll: true });
    };
  }, []);

  // Clavier : l'écouteur lit toujours les dernières fonctions.
  const onKey = React.useRef<(e: KeyboardEvent) => void>(() => {});
  React.useEffect(() => {
    onKey.current = (e) => {
      const inMedia = e.target instanceof HTMLVideoElement || e.target instanceof HTMLInputElement;
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowRight" && !inMedia && canMove) {
        e.preventDefault();
        move(1);
      } else if (e.key === "ArrowLeft" && !inMedia && canMove) {
        e.preventDefault();
        move(-1);
      } else if (e.key === "Tab" && dialog.current) {
        // Le focus tourne dans la visionneuse et n'en sort pas.
        const stops = Array.from(dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.tabIndex >= 0 && el.offsetParent !== null);
        const first = stops[0];
        const last = stops[stops.length - 1];
        const at = document.activeElement;
        const outside = !dialog.current.contains(at) || at === dialog.current;
        if (e.shiftKey && (at === first || outside)) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && (at === last || outside)) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
  });
  React.useEffect(() => {
    const listener = (e: KeyboardEvent) => onKey.current(e);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  // La petite bande garde la vue courante à l'écran.
  React.useEffect(() => {
    const el = reel.current;
    const frame = el?.children[fileIndex] as HTMLElement | undefined;
    if (el && frame) el.scrollTo({ left: frame.offsetLeft - (el.clientWidth - frame.offsetWidth) / 2 });
  }, [fileIndex, media.id]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied("yes");
      window.setTimeout(() => setCopied(null), 2200);
    } catch {
      // Presse-papiers refusé : le lien s'affiche pour être copié à la main.
      setCopied("manual");
    }
  };
  const share = () => navigator.share({ title: media.title, url: shareUrl }).catch(() => {});
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else dialog.current?.requestFullscreen().catch(() => {});
  };

  const ring = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#86EFAC]";
  const tool = `flex h-12 min-w-12 items-center justify-center gap-2 px-3 text-base text-white transition-colors hover:bg-white/15 ${ring}`;
  const arrow = `absolute top-1/2 z-10 flex h-14 w-12 -translate-y-1/2 items-center justify-center bg-[#07110B]/80 text-white transition-colors hover:bg-primary ${ring}`;

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={media.title}
      tabIndex={-1}
      className="fixed inset-0 z-[9999] text-white outline-none"
    >
      <div ref={backdrop} className="absolute inset-0 bg-[#07110B]" />

      <div className="absolute inset-0 grid grid-cols-1 grid-rows-[3rem_minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[3.5rem_minmax(0,1fr)]">
        {/* La photo. Placée avant le reste : elle grandit par-dessous les commandes. */}
        <div
          className="relative col-start-1 row-start-2 touch-pan-y"
          onTouchStart={(e) => {
            touch.current = e.touches.length === 1 ? e.touches[0].clientX : null;
          }}
          onTouchEnd={(e) => {
            const dx = touch.current === null ? 0 : e.changedTouches[0].clientX - touch.current;
            touch.current = null;
            if (Math.abs(dx) > 50 && canMove) move(dx < 0 ? 1 : -1);
          }}
        >
          <div ref={picture} className="absolute inset-0 lg:inset-x-16 lg:bottom-4">
            {isVideo && shown.playing && embedUrl ? (
              <iframe src={embedUrl} title={media.title} allowFullScreen allow="autoplay; encrypted-media; picture-in-picture; fullscreen" className="absolute inset-0 h-full w-full bg-black" />
            ) : isVideo && shown.playing ? (
              <video src={media.url} controls autoPlay playsInline className="absolute inset-0 h-full w-full bg-black object-contain" />
            ) : (
              <>
                <div key={`u-${image}`} ref={under} aria-hidden className="absolute inset-0 bg-contain bg-center bg-no-repeat" />
                {image && <Photo key={`l-${image}`} src={image} alt={isAlbum ? t("strip.frame_alt", { n: fileIndex + 1, title: media.title }) : media.title} fit="contain" first sizes="(max-width: 1023px) 100vw, calc(100vw - 508px)" />}
                {isVideo && (
                  <button
                    type="button"
                    onClick={() => setShown((v) => ({ ...v, playing: true }))}
                    className={`absolute left-1/2 top-1/2 flex h-14 -translate-x-1/2 -translate-y-1/2 items-center gap-3 bg-primary px-6 text-lg font-medium text-white ${ring}`}
                  >
                    <Play size={18} className="fill-current" /> {t("modal.play")}
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        <>
          <Chrome className="col-span-full row-start-1 flex items-center justify-between">
            <p aria-live="polite" className="truncate pl-4 text-base tabular-nums text-white/85 lg:pl-6">
              {isAlbum
                ? t("strip.position", { n: fileIndex + 1, total: files.length })
                : position && position.total > 1
                  ? t("modal.counter", { index: position.index, total: position.total })
                  : ""}
            </p>
            <div className="flex shrink-0">
              {original && (
                <a href={downloadUrl(original)} download className={tool} aria-label={t("modal.download")}>
                  <Download size={19} /> <span className="hidden lg:inline">{t("modal.download")}</span>
                </a>
              )}
              {typeof document !== "undefined" && document.fullscreenEnabled && (
                <button type="button" onClick={toggleFull} aria-pressed={full} aria-label={t("modal.fullscreen")} className={tool}>
                  {full ? <Minimize size={19} /> : <Maximize size={19} />} <span className="hidden lg:inline">{t("modal.fullscreen")}</span>
                </button>
              )}
              <button type="button" onClick={close} aria-label={t("modal.close")} className={tool}>
                <X size={21} /> <span className="hidden sm:inline">{t("modal.close")}</span>
              </button>
            </div>
          </Chrome>

          {canMove && (
            <Chrome className="pointer-events-none relative col-start-1 row-start-2 [&>button]:pointer-events-auto">
              <button type="button" onClick={() => move(-1)} aria-label={isAlbum && fileIndex > 0 ? t("modal.prev_file") : t("modal.prev")} className={`${arrow} left-0`}>
                <ArrowLeft size={22} />
              </button>
              <button type="button" onClick={() => move(1)} aria-label={isAlbum && fileIndex < files.length - 1 ? t("modal.next_file") : t("modal.next")} className={`${arrow} right-0`}>
                <ArrowRight size={22} />
              </button>
            </Chrome>
          )}

          <Chrome className="relative row-start-3 flex min-h-0 min-w-0 flex-col bg-[#07110B] lg:col-start-2 lg:row-start-2 lg:justify-end lg:pr-8">
            {isAlbum && (
              <div ref={reel} role="group" aria-label={t("modal.album_content")} className="relative flex shrink-0 gap-1.5 overflow-x-auto px-4 py-3 [scrollbar-width:thin] lg:order-3 lg:px-0 lg:pb-6">
                {files.map((f, i) => (
                  <button
                    key={`${f.url}-${i}`}
                    type="button"
                    tabIndex={i === fileIndex ? 0 : -1}
                    onClick={() => setShown((v) => ({ ...v, file: i }))}
                    aria-label={t("modal.file", { n: i + 1 })}
                    aria-current={i === fileIndex}
                    className={`relative h-12 w-[4.5rem] shrink-0 overflow-hidden bg-white/10 ${i === fileIndex ? "outline-2 outline-offset-1 outline-[#86EFAC]" : "opacity-60 hover:opacity-100"}`}
                  >
                    <Photo src={f.url} alt="" sizes="72px" />
                  </button>
                ))}
              </div>
            )}
            <div className="max-h-[24svh] overflow-y-auto overscroll-contain px-4 pb-3 pt-1 lg:order-1 lg:max-h-none lg:px-0 lg:pb-6">
              <h2 className="font-serif text-lg font-semibold leading-snug lg:text-2xl">{media.title}</h2>
              {media.category && <p className="mt-2 text-base text-white/75">{categoryLabel(media.category, t)}</p>}
              {media.description && <p className="mt-3 text-base leading-relaxed text-white/85">{media.description}</p>}
            </div>
            <div className="shrink-0 border-t border-white/20 px-1 lg:order-2 lg:px-0">
              <div className="flex">
                <button type="button" onClick={copyLink} className={`${tool} flex-1 lg:justify-start`}>
                  {copied === "yes" ? <Check size={18} /> : <Link2 size={18} />}
                  <span aria-live="polite">{copied === "yes" ? t("modal.link_copied") : t("modal.copy_link")}</span>
                </button>
                {typeof navigator !== "undefined" && !!navigator.share && (
                  <button type="button" onClick={share} className={`${tool} flex-1`}>
                    <Share2 size={18} /> {t("modal.share")}
                  </button>
                )}
              </div>
              {copied === "manual" && (
                <input
                  readOnly
                  autoFocus
                  value={shareUrl}
                  aria-label={t("modal.link_label")}
                  onFocus={(e) => e.currentTarget.select()}
                  className="mb-3 w-full border border-white/40 bg-transparent px-3 py-2.5 text-base text-white"
                />
              )}
            </div>
          </Chrome>
        </>
      </div>
    </div>
  );
}

/** Zone de commandes : apparaît en fondu pendant que la photo prend sa place. */
function Chrome({ className, children }: { className: string; children: React.ReactNode }) {
  return <div className={className} data-chrome>{children}</div>;
}
