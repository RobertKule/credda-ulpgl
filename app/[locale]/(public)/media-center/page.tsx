// app/[locale]/media-center/page.tsx
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import MediaCenterHero from "@/components/media/MediaCenterHero";
import MediaCenterExplorer from "@/components/media/MediaCenterExplorer";
import { absoluteUrl, getRequestSiteUrl, FALLBACK_OG_IMAGE } from "@/lib/site-url";
import { isDirectVideoFile, isImageUrl, getVideoPreviewSource } from "@/lib/media-preview";
import type { MediaItem } from "@/lib/mediatheque/types";

// Photos de l'institution : repli du carrousel si la galerie n'a pas assez d'images.
const FALLBACK_HERO = [
  "/images/hero/onSiteCredda.jpeg",
  "/images/hero/seanceCredda.jpg",
  "/images/hero/surlaClinique.jpg",
  "/images/hero/bureauCredda.jpg",
];

/** next/image n'accepte que les domaines déclarés : on ne garde que le local et Supabase. */
const canUseInHero = (src: string) =>
  src.startsWith("/") || /^https:\/\/[^/]+\.supabase\.co\//.test(src);

interface GalleryImageTranslation {
  language: string;
  title: string;
  description: string | null;
  galleryImageId: string;
}

interface GalleryImage {
  id: string;
  src: string;
  category: string;
  order: number;
  featured: boolean;
  eventId: string | null;
  createdAt: Date;
  updatedAt: Date;
  translations: GalleryImageTranslation[] | null;
  files?: { url: string; fileType: string }[] | null;
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ media?: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t_meta = await getTranslations({ locale, namespace: "MediaCenter.hero" });

  const pageTitle = `${t_meta("title")} | CREDDA-ULPGL`;
  const pageDescription = t_meta("subtitle");
  const mediaId = (await searchParams)?.media;
  const siteUrl = await getRequestSiteUrl();

  // Lien profond vers un média : l'aperçu social reprend son titre et son image.
  if (mediaId) {
    const item = await db.galleryImage
      .findUnique({
        where: { id: mediaId },
        include: { translations: { where: { language: locale } }, files: true },
      })
      .catch(() => null);

    if (item) {
      const title = item.translations?.[0]?.title || pageTitle;
      const description = item.translations?.[0]?.description || pageDescription;
      const url = `${siteUrl}/${locale}/media-center?media=${encodeURIComponent(mediaId)}`;
      const preview = getVideoPreviewSource({
        url: item.src,
        thumbnailUrl: item.src,
      });
      const image =
        absoluteUrl(
          isImageUrl(item.src)
            ? item.src
            : preview.kind === "image"
              ? preview.src
              : FALLBACK_OG_IMAGE,
          siteUrl
        ) ?? undefined;

      return {
        title: `${title} | CREDDA-ULPGL`,
        description,
        alternates: { canonical: url },
        openGraph: {
          title,
          description,
          url,
          type: "article",
          images: image ? [{ url: image }] : undefined,
        },
        twitter: {
          card: "summary_large_image",
          title,
          description,
          images: image ? [image] : undefined,
        },
      };
    }
  }

  return {
    title: pageTitle,
    description: pageDescription,
    alternates: { canonical: `${siteUrl}/${locale}/media-center` },
  };
}

export default async function MediaCenterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  // FETCH GALLERY IMAGES WITH TRANSLATIONS
  const galleryImagesData = await db.galleryImage.findMany({
    include: {
      translations: {
        where: { language: locale },
      },
      files: true,
    },
    orderBy: [
      { order: 'asc' },
      { createdAt: 'desc' },
    ],
  });

  const galleryImages = galleryImagesData as unknown as GalleryImage[];

  // MAPPING DATA FOR EXPLORER
  const mappedMedia: MediaItem[] = galleryImages.map((gi) => {
    const isVideo = !!(
      gi.src?.includes("youtube.com") ||
      gi.src?.includes("youtu.be") ||
      gi.src?.includes("vimeo.com") ||
      isDirectVideoFile(gi.src) ||
      gi.files?.some((f) => f.fileType === "VIDEO" || isDirectVideoFile(f.url))
    );
    
    const media: MediaItem = {
      id: gi.id,
      title: gi.translations?.[0]?.title || `Média ${gi.category}`,
      type: isVideo ? "VIDEO" : "IMAGE",
      source: "LOCAL",
      url: isVideo
        ? (isDirectVideoFile(gi.src) ? gi.src : gi.files?.find((f) => isDirectVideoFile(f.url))?.url) ||
          gi.files?.[0]?.url ||
          gi.src
        : gi.src,
      thumbnailUrl: gi.src,
      category: gi.category || "General",
      createdAt: gi.createdAt ? new Date(gi.createdAt).toISOString() : new Date().toISOString(),
      files: gi.files || []
    };

    if (gi.translations?.[0]?.description) {
      media.description = gi.translations[0].description;
    }
    // Une couverture n'a de sens que si c'est bien une image.
    if (isVideo && isImageUrl(gi.src)) {
      media.coverImageUrl = gi.src;
    }

    return media;
  });

  const stats = {
    media: galleryImages.length,
    videos: mappedMedia.filter(m => m.type === "VIDEO").length
  };

  // Carrousel : photos mises en avant d'abord, puis les plus récentes.
  const heroImages = [
    ...mappedMedia.filter((m, i) => m.type === "IMAGE" && galleryImages[i].featured),
    ...mappedMedia.filter((m, i) => m.type === "IMAGE" && !galleryImages[i].featured),
  ]
    .map((m) => m.url)
    .filter((u) => canUseInHero(u));
  const heroSources = Array.from(new Set([...heroImages.slice(0, 4), ...FALLBACK_HERO])).slice(0, 4);

  // Images révélées au survol des cartes de chiffres : la plus récente photo et un aperçu de reportage.
  const firstVideo = mappedMedia.find((m) => m.type === "VIDEO");
  const videoSource = firstVideo
    ? getVideoPreviewSource({ url: firstVideo.url, thumbnailUrl: firstVideo.thumbnailUrl, coverImageUrl: firstVideo.coverImageUrl })
    : null;
  const previews = {
    media: mappedMedia.find((m) => m.type === "IMAGE")?.thumbnailUrl ?? null,
    photos: mappedMedia.filter((m) => m.type === "IMAGE")[1]?.thumbnailUrl ?? mappedMedia.find((m) => m.type === "IMAGE")?.thumbnailUrl ?? null,
    videos: videoSource?.kind === "image" ? videoSource.src : null,
  };

  return (
    <main className="min-h-screen bg-background selection:bg-primary selection:text-primary-foreground relative">
      {/* HERO SECTION - Premium Immersive */}
      <MediaCenterHero stats={stats} images={heroSources} previews={previews} />

      {/* EXPLORER SECTION - Filters, Grid, Pagination */}
      <section className="relative pt-2 bg-background">
        <MediaCenterExplorer media={mappedMedia} />
      </section>
    </main>
  );
}
