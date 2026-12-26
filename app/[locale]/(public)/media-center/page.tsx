// app/[locale]/media-center/page.tsx
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import Mediatheque from "@/components/media/Mediatheque";
import { readPosters, readRatios } from "@/components/media/probe";
import type { ContactItem } from "@/components/media/types";
import { absoluteUrl, getRequestSiteUrl, FALLBACK_OG_IMAGE } from "@/lib/site-url";
import { isDirectVideoFile, isImageUrl, getVideoPreviewSource, getVimeoId, getYouTubeId } from "@/lib/media-preview";

const DATE_LOCALE: Record<string, string> = { fr: "fr-FR", en: "en-GB", sw: "sw-TZ" };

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
  const t = await getTranslations({ locale, namespace: "MediaCenter" });

  const rows = await db.galleryImage.findMany({
    include: { translations: true, files: true },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  const isVideoUrl = (url: string) => !!getYouTubeId(url) || !!getVimeoId(url) || isDirectVideoFile(url);
  const videoFileOf = (row: (typeof rows)[number]) =>
    row.files.find((f) => f.fileType === "VIDEO" || isDirectVideoFile(f.url))?.url ?? null;

  const drafts = rows.map((row) => {
    const isVideo = isVideoUrl(row.src) || videoFileOf(row) !== null;
    return {
      row,
      isVideo,
      url: isVideo && !isVideoUrl(row.src) ? videoFileOf(row) ?? row.src : row.src,
      // Une photo déposée seule n'a pas de fichier d'album : c'est une série d'une vue.
      photos: isVideo ? [] : row.files.length > 0 ? row.files.map((f) => f.url) : [row.src],
    };
  });

  const [ratios, posters] = await Promise.all([
    readRatios(drafts.flatMap((d) => (d.isVideo ? (isImageUrl(d.row.src) ? [d.row.src] : []) : [d.row.src, ...d.photos]))),
    readPosters(drafts.filter((d) => d.isVideo).map((d) => d.url)),
  ]);

  const items: ContactItem[] = drafts.map(({ row, isVideo, url, photos }) => {
    // Texte dans la langue de la page, sinon en français, sinon ce qui existe.
    const text =
      row.translations.find((tr) => tr.language === locale) ??
      row.translations.find((tr) => tr.language === "fr") ??
      row.translations[0];
    const youtube = getYouTubeId(url);
    const cover = isImageUrl(row.src) ? row.src : null;
    const poster = isVideo ? cover ?? (youtube ? posters.get(youtube) ?? `https://img.youtube.com/vi/${youtube}/hqdefault.jpg` : null) : row.src;
    return {
      id: row.id,
      title: text?.title.trim().replace(/\s+([:;?!])/g, "\u00a0$1") || t("untitled"),
      description: text?.description?.trim() || undefined,
      type: isVideo ? "VIDEO" : "IMAGE",
      source: "LOCAL",
      url,
      thumbnailUrl: row.src,
      coverImageUrl: isVideo && cover ? cover : undefined,
      category: row.category || "General",
      createdAt: row.createdAt.toISOString(),
      dateLabel: row.createdAt.toLocaleDateString(DATE_LOCALE[locale] ?? "fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Africa/Lubumbashi",
      }),
      files: photos.map((photo) => ({ url: photo, fileType: "IMAGE", ratio: ratios.get(photo) })),
      poster,
      // Un « short » est filmé debout ; toute autre vidéo est en 16/9.
      posterRatio: isVideo
        ? (cover && ratios.get(cover)) || (/youtube\.com\/shorts\//.test(url) ? 9 / 16 : 16 / 9)
        : ratios.get(row.src),
    };
  });

  // Tirage d'ouverture : la photo mise en avant par l'équipe, sinon la plus récente.
  const first =
    items.find((m, i) => m.type === "IMAGE" && rows[i].featured) ?? items.find((m) => m.type === "IMAGE") ?? items[0];

  return (
    <div className="min-h-screen bg-background">
      <Mediatheque items={items} firstId={first?.id ?? null} />
    </div>
  );
}
