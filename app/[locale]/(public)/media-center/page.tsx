// app/[locale]/media-center/page.tsx
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import MediaCenterHero from "@/components/media/MediaCenterHero";
import MediaCenterExplorer from "@/components/media/MediaCenterExplorer";
import { absoluteUrl, getSiteUrl, FALLBACK_OG_IMAGE } from "@/lib/site-url";
import { isDirectVideoFile, isImageUrl, getVideoPreviewSource } from "@/lib/media-preview";

interface EventTranslation {
  language: string;
  title: string;
  description: string;
  content: string | null;
  eventId: string;
}

interface Event {
  id: string;
  slug: string;
  date: Date;
  location: string;
  type: string;
  coverImageUrl: string | null;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
  translations: EventTranslation[] | null;
}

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
      const url = `${getSiteUrl()}/${locale}/media-center?media=${encodeURIComponent(mediaId)}`;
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
              : FALLBACK_OG_IMAGE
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
    alternates: { canonical: `${getSiteUrl()}/${locale}/media-center` },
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
  const mappedMedia = galleryImages.map(gi => {
    const isVideo = !!(
      gi.src?.includes("youtube.com") ||
      gi.src?.includes("youtu.be") ||
      gi.src?.includes("vimeo.com") ||
      isDirectVideoFile(gi.src) ||
      gi.files?.some((f) => f.fileType === "VIDEO" || isDirectVideoFile(f.url))
    );
    
    const media: any = {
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
    events: 0,
    media: galleryImages.length,
    videos: mappedMedia.filter(m => m.type === "VIDEO").length
  };

  return (
    <main className="min-h-screen bg-background selection:bg-primary selection:text-primary-foreground relative">
      {/* HERO SECTION - Premium Immersive */}
      <MediaCenterHero stats={stats} />

      {/* EXPLORER SECTION - Filters, Grid, Pagination */}
      <section className="relative py-24 bg-background">
        <MediaCenterExplorer media={mappedMedia} />
      </section>

      {/* INSTITUTIONAL FOOTER ACCENT */}
      <div className="py-24 border-t border-border/50 flex flex-col items-center gap-6 opacity-30">
         <div className="h-16 w-px bg-gradient-to-b from-primary to-transparent" />
         <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-foreground">
           CREDDA Digital Heritage
         </p>
      </div>
    </main>
  );
}
