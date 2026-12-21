"use client";

import React from "react";
import { m as motion } from "framer-motion";
import { Play, ZoomIn, Images, Film } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";

import type { MediaItem } from "@/lib/mediatheque/types";
import MediaPreview from "./MediaPreview";

interface MediaCardProps {
  media: MediaItem;
  onClick: () => void;
  /** square : carré · video : 16/9 · fill : remplit la case de la mosaïque. */
  shape?: "square" | "video" | "fill";
  /** Rang dans la rangée, pour décaler l'apparition des cartes. */
  index?: number;
}

const SHAPE = { square: "aspect-square", video: "aspect-video", fill: "h-full min-h-[160px]" } as const;

export default function MediaCard({ media, onClick, shape = "square", index = 0 }: MediaCardProps) {
  const t = useTranslations("MediaCenter.card");
  const isAlbum = media.files && media.files.length > 1;
  const isVideo = media.type === "VIDEO";

  // Les vidéos passent par MediaPreview, qui sait extraire un aperçu réel.
  const resolvedThumbnail: string | null = isVideo ? null : media.thumbnailUrl || null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, delay: (index % 4) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      data-media-id={media.id}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`${t("open")} : ${media.title}`}
      className={`group relative ${SHAPE[shape]} overflow-hidden rounded-2xl cursor-pointer bg-card/40 border border-border/50 hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-[border-color,box-shadow,transform] duration-500 hover:-translate-y-1 shadow-lg shadow-black/5 hover:shadow-xl hover:shadow-primary/10`}
    >
      {/* THUMBNAIL / COVER */}
              {resolvedThumbnail ? (
          // If the thumbnail is an external URL (e.g., YouTube video URL), fall back to a plain <img>
          // Next/Image only supports domains listed in next.config.js.
          resolvedThumbnail.startsWith('/') ? (
            <Image
              src={resolvedThumbnail}
              alt={media.title}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
              className="object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
            />
          ) : (
            <img
              src={resolvedThumbnail}
              alt={media.title}
              loading="lazy"
              decoding="async"
              className="object-cover w-full h-full transition-transform duration-1000 ease-out group-hover:scale-110"
            />
          )
        ) : isVideo ? (
          /* Aperçu réel : vignette fournie, miniature YouTube,
             ou image extraite du fichier vidéo à 1,5 seconde. */
          <MediaPreview
            url={media.url}
            thumbnailUrl={media.thumbnailUrl}
            coverImageUrl={media.coverImageUrl}
            title={media.title}
            sizes="(max-width: 768px) 50vw, 33vw"
            showPlayIcon={false}
          />
        ) : (
          <div className="w-full h-full bg-muted/30" />
        )}

      {/* PLAY ICON PERMANENT pour les vidéos — visible même sans hover */}
      {isVideo && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="w-16 h-16 rounded-full bg-black/50 backdrop-blur-sm border-2 border-white/20 flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-110">
            <Play size={28} className="fill-white text-white ml-1" />
          </div>
        </div>
      )}

      {/* OVERLAY au hover */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 [@media(hover:none)]:opacity-100 group-hover:opacity-100 transition-all duration-500 flex flex-col items-center justify-end p-4 sm:p-8 text-center z-20">
        <div className="mb-4 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 delay-75 [@media(hover:none)]:hidden">
          {!isVideo && isAlbum && (
            <div className="flex flex-col items-center gap-2">
              <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center shadow-2xl shadow-primary/40 border border-white/20">
                <Images size={24} className="text-white" />
              </div>
              <span className="text-[10px] font-black uppercase text-white tracking-widest bg-black/50 px-3 py-1 rounded-full backdrop-blur-md">
                {t("album")}
              </span>
            </div>
          )}
          {!isVideo && !isAlbum && (
            <div className="w-14 h-14 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/20">
              <ZoomIn size={24} className="text-white" />
            </div>
          )}
        </div>

        <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 delay-100">
          <p className="text-white text-[10px] font-black uppercase tracking-[0.2em] mb-2">
            {media.category}
          </p>
          <h4 className="text-white text-sm font-serif font-bold line-clamp-2 leading-tight">
            {media.title}
          </h4>
        </div>
      </div>

      {/* BADGE album (coin haut droit) */}
      {isAlbum && (
        <div className="absolute top-4 right-4 z-30 px-3 py-1.5 rounded-xl bg-black/60 backdrop-blur-md flex items-center gap-1.5 text-white border border-white/10 group-hover:opacity-0 transition-all duration-500">
          <Images size={14} />
          <span className="text-[10px] font-bold">{media.files?.length}</span>
        </div>
      )}

      {/* BADGE vidéo (coin haut droit) quand pas d'album */}
      {!isAlbum && isVideo && (
        <div className="absolute top-4 left-4 z-30 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md flex items-center gap-1.5 text-white border border-white/15 text-[10px] font-black uppercase tracking-widest">
          <Film size={11} />
          {t("video")}
        </div>
      )}

      {/* ACCENT BORDER PRE-HOVER */}
      <div className="absolute inset-x-0 bottom-0 h-1 bg-primary/40 scale-x-0 group-hover:scale-x-100 transition-transform duration-700 ease-in-out z-30" />
    </motion.div>
  );
}
