"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { m as motion, animate, useAnimationFrame, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Images, Loader2, Play, ZoomIn } from "lucide-react";
import { Link } from "@/navigation";
import { useTranslations } from "next-intl";
import { RiseTitle, TEXT_LINK } from "@/components/home/motion";
import MediaLightbox from "@/components/media/MediaLightbox";
import MediaPreview from "@/components/media/MediaPreview";
import { useMediaDeepLink } from "@/components/media/useMediaDeepLink";

/** Nombre de photos montrées : les plus récentes. */
const VISIBLE_COUNT = 8;
/** Vitesse du défilement automatique, en pixels par seconde. */
const SPEED_PX_PER_S = 45;
const CARD_GAP = 12;
/** Même hauteur pour toutes, largeurs variées : un ruban de photos, pas une rangée de cartes. */
const FORMATS = ["aspect-[4/3]", "aspect-[3/4]", "aspect-[3/2]", "aspect-square"];

export interface GalleryImage {
  id?: string | number;
  src?: string;
  imageUrl?: string;
  title?: string;
  description?: string;
  category?: string;
  type?: "IMAGE" | "VIDEO";
  files?: { url: string; fileType: string; thumbnailUrl?: string; }[];
}

export default function GalleryGrid({
  images = [],
  totalCount = 0,
}: {
  images?: GalleryImage[];
  totalCount?: number;
}) {
  const t = useTranslations("HomePage");
  const reduce = useReducedMotion();
  const [selectedMediaIndex, setSelectedMediaIndex] = useState<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [nudged, setNudged] = useState(false);

  // Les plus récentes (la requête les renvoie de la plus récente à la plus ancienne).
  const allImages = (images as GalleryImage[])
    .filter((img) => img.src || img.imageUrl)
    .slice(0, VISIBLE_COUNT)
    .map((img, idx) => {
      const url = img.src || img.imageUrl || "";
      return {
        id: String(img.id ?? idx),
        url,
        thumbnailUrl: url,
        source: "LOCAL" as "LOCAL" | "EXTERNAL",
        createdAt: new Date().toISOString(),
        title: img.title || "",
        description: img.description || undefined,
        category: img.category || "",
        type: img.type || "IMAGE",
        files: img.files || [],
      };
    });

  // Si la série est courte, on la répète pour que la piste dépasse toujours l'écran.
  const seriesLength = allImages.length === 0 ? 0 : Math.max(allImages.length, 5);

  // ─── Piste en boucle ───
  // Trois copies de la série : on garde la position dans la copie du milieu,
  // ce qui permet de défiler dans les deux sens sans jamais voir de bord.
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const inView = useInView(viewportRef, { margin: "200px" });
  const x = useMotionValue(0);
  const setWidth = useRef(0);
  const cardStep = useRef(0);
  const animating = useRef(false);
  const nudgeTimer = useRef<number | null>(null);

  useEffect(() => () => { if (nudgeTimer.current) window.clearTimeout(nudgeTimer.current); }, []);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track || seriesLength === 0) return;
    // Une copie entière, marge comprise ; le pas des boutons est une largeur moyenne.
    const copy = track.children[0] as HTMLElement | undefined;
    if (!copy) return;
    setWidth.current = copy.offsetWidth;
    cardStep.current = copy.offsetWidth / seriesLength;
    // Position de départ : début de la copie du milieu.
    if (x.get() === 0) x.set(-setWidth.current);
  }, [seriesLength, x]);

  useEffect(() => {
    measure();
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  // Ramène la position dans la copie du milieu, sans effet visible.
  const normalize = useCallback(() => {
    const w = setWidth.current;
    if (w === 0) return;
    let v = x.get();
    while (v <= -2 * w) v += w;
    while (v > -w) v -= w;
    x.set(v);
  }, [x]);

  const paused = hovered || focused || nudged || selectedMediaIndex !== null || !!reduce || !inView;

  // Le temps écoulé est calculé ici plutôt que reçu : framer-motion plafonne son
  // `delta` à 40 ms, ce qui ralentirait le défilement sur un écran peu fluide.
  const lastT = useRef<number | null>(null);
  useAnimationFrame((time) => {
    const dt = lastT.current === null ? 0 : Math.min(time - lastT.current, 100);
    lastT.current = time;
    if (paused || animating.current || setWidth.current === 0) return;
    x.set(x.get() - (SPEED_PX_PER_S * dt) / 1000);
    normalize();
  });

  const slide = (dir: 1 | -1) => {
    if (animating.current || setWidth.current === 0) return;
    animating.current = true;
    setNudged(true);
    const controls = animate(x, x.get() - dir * cardStep.current * 2, {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
      onComplete: () => {
        animating.current = false;
        normalize();
      },
    });
    // Après un geste sur un écran tactile, le défilement reprend au bout de quelques secondes.
    if (nudgeTimer.current) window.clearTimeout(nudgeTimer.current);
    nudgeTimer.current = window.setTimeout(() => setNudged(false), 6000);
    void controls;
  };

  // ─── Lien public et direct : ?media=<id> ouvre le média correspondant ───
  const openedId = selectedMediaIndex !== null ? allImages[selectedMediaIndex]?.id ?? null : null;

  useMediaDeepLink(
    openedId,
    (id) => {
      const index = allImages.findIndex((img) => img.id === id);
      if (index === -1) return;
      setSelectedMediaIndex(index);
    },
    allImages.length > 0
  );

  const displayTotal = totalCount || allImages.length;

  if (allImages.length === 0) {
    return (
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-16 lg:py-24">
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-muted-foreground">
          <Loader2 size={28} className="animate-spin opacity-40" />
          <p className="text-sm font-medium opacity-60">Galerie en cours de chargement…</p>
        </div>
      </div>
    );
  }

  const renderCard = (pos: number, copy: number) => {
    const idx = pos % allImages.length;
    const img = allImages[idx];
    const isAlbum = img.files && img.files.length > 1;
    const isVideo = img.type === "VIDEO";
    const thumbnailUrl = !isVideo ? img.thumbnailUrl || img.url : "";
    const real = copy === 1; // seule la copie du milieu est dans l'ordre de tabulation
    return (
      <div
        key={`${copy}-${pos}`}
        role="button"
        tabIndex={real ? 0 : -1}
        aria-hidden={real ? undefined : true}
        aria-label={t("Gallery.open", { title: img.title || "CREDDA" })}
        onClick={() => setSelectedMediaIndex(idx)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setSelectedMediaIndex(idx);
          }
        }}
        className="group w-min shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <div className={`relative h-[300px] overflow-hidden bg-muted lg:h-[clamp(380px,56vh,560px)] ${FORMATS[pos % FORMATS.length]}`}>
        {isVideo ? (
          <MediaPreview
            url={img.url}
            thumbnailUrl={img.thumbnailUrl}
            title={img.title}
            sizes="(max-width: 1024px) 450px, 760px"
          />
        ) : (
          <Image
            src={thumbnailUrl}
            alt={img.title || "Galerie CREDDA"}
            fill
            sizes="(max-width: 1024px) 450px, 760px"
            className="object-cover object-center transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
        )}

        {/* Survol : icône d'action au centre */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          {isVideo ? (
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary shadow-2xl shadow-primary/40">
              <Play size={20} className="ml-1 fill-white text-white" />
            </span>
          ) : isAlbum ? (
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-primary shadow-2xl">
              <Images size={20} className="text-white" />
            </span>
          ) : (
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-white/15 backdrop-blur-xl">
              <ZoomIn size={20} className="text-white" />
            </span>
          )}
        </div>

        </div>
        <p className="mt-4 line-clamp-2 min-h-[2.8em] pr-4 text-sm leading-[1.4] text-foreground">{img.title}</p>
      </div>
    );
  };

  return (
    <div className="w-full pb-24 lg:pb-36">
      <div className="mb-10 flex flex-col gap-6 px-6 md:flex-row md:items-end md:justify-between lg:mb-16 lg:px-12">
        <RiseTitle text={`${t("Gallery.title")} ${t("Gallery.title_highlight")}`} className="max-w-[14ch] text-4xl text-foreground lg:text-7xl" />
        <Link href="/media-center" className={`${TEXT_LINK} text-foreground md:mb-2`}>
          {t("Gallery.cta_view_all")} ({displayTotal})
          <ArrowUpRight size={17} />
        </Link>
      </div>

      {/* Bande unique : défile seule, s'arrête au survol et montre ses boutons */}
      <div
        ref={viewportRef}
        role="region"
        aria-roledescription="carrousel"
        aria-label={t("Gallery.title_highlight")}
        className="group/strip relative overflow-clip"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={() => setFocused(false)}
      >
        <motion.div ref={trackRef} style={{ x }} className="flex w-max will-change-transform" >
          {[0, 1, 2].map((copy) => (
            <div key={copy} className="flex shrink-0" style={{ gap: CARD_GAP, paddingRight: CARD_GAP }}>
              {Array.from({ length: seriesLength }, (_, pos) => renderCard(pos, copy))}
            </div>
          ))}
        </motion.div>

        {/* Boutons : visibles au survol, au focus clavier, et en permanence sur écran tactile */}
        {(["prev", "next"] as const).map((dir) => (
          <button
            key={dir}
            type="button"
            onClick={() => slide(dir === "next" ? 1 : -1)}
            aria-label={t(dir === "next" ? "Gallery.next" : "Gallery.prev")}
            className={`absolute top-[45%] z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-border/60 bg-background/95 text-foreground shadow-xl backdrop-blur-md transition-all duration-300 hover:bg-primary hover:text-primary-foreground focus:opacity-100 focus-visible:ring-2 focus-visible:ring-primary group-hover/strip:opacity-100 [@media(hover:none)]:opacity-100 opacity-0 ${
              dir === "next" ? "right-3 sm:right-6" : "left-3 sm:left-6"
            }`}
          >
            {dir === "next" ? <ChevronRight size={22} /> : <ChevronLeft size={22} />}
          </button>
        ))}
      </div>

      {/* LIGHTBOX */}
      <MediaLightbox
        isOpen={selectedMediaIndex !== null}
        onClose={() => setSelectedMediaIndex(null)}
        media={selectedMediaIndex !== null ? allImages[selectedMediaIndex] : null}
        onNext={() => setSelectedMediaIndex((prev) => (prev !== null ? (prev + 1) % allImages.length : null))}
        onPrev={() => setSelectedMediaIndex((prev) => (prev !== null ? (prev - 1 + allImages.length) % allImages.length : null))}
      />
    </div>
  );
}
