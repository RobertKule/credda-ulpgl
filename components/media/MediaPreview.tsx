"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { Film, Play } from "lucide-react";
import { getVideoPreviewSource } from "@/lib/media-preview";

interface MediaPreviewProps {
  url?: string | null;
  thumbnailUrl?: string | null;
  coverImageUrl?: string | null;
  title?: string;
  /** Valeur de l'attribut sizes de next/image. */
  sizes?: string;
  className?: string;
  /** Affiche la pastille de lecture au centre. */
  showPlayIcon?: boolean;
}

/**
 * Aperçu d'un média vidéo.
 *
 * Trois sources possibles, dans l'ordre : une vignette fournie, la miniature
 * YouTube, ou une image extraite du fichier vidéo lui-même à 1,5 seconde.
 * Si aucune ne répond, un repli graphique aux couleurs de l'institution
 * remplace l'aplat de couleur vide d'avant.
 */
export default function MediaPreview({
  url,
  thumbnailUrl,
  coverImageUrl,
  title,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  className = "",
  showPlayIcon = true,
}: MediaPreviewProps) {
  const source = useMemo(
    () => getVideoPreviewSource({ url, thumbnailUrl, coverImageUrl }),
    [url, thumbnailUrl, coverImageUrl]
  );

  // Chaîne de repli : maxresdefault n'existe pas pour toutes les vidéos
  // YouTube, et une source peut disparaître après coup.
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  const candidates =
    source.kind === "image" ? [source.src, ...source.fallbacks] : [];
  const currentSrc = candidates[attempt];

  // next/image refuse un hôte absent de remotePatterns en levant une erreur de
  // rendu, qu'aucun onError ne rattrape. On l'utilise donc pour les chemins
  // locaux et les miniatures YouTube, déjà déclarés, et on passe à une balise
  // image simple pour toute autre source, comme ailleurs dans la médiathèque.
  const optimizable =
    !!currentSrc &&
    (currentSrc.startsWith("/") || currentSrc.startsWith("https://img.youtube.com/"));

  const onImageError = () => {
    if (attempt < candidates.length - 1) setAttempt((a) => a + 1);
    else setFailed(true);
  };

  const Placeholder = (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-primary/20 via-card to-background">
      <span className="w-14 h-14 rounded-full bg-background/70 border border-border flex items-center justify-center text-primary">
        <Film size={22} />
      </span>
      {title && (
        <p className="px-6 text-center text-xs font-semibold text-foreground/70 line-clamp-2">
          {title}
        </p>
      )}
    </div>
  );

  return (
    <div className={`absolute inset-0 ${className}`}>
      {source.kind === "image" && !failed && currentSrc ? (
        optimizable ? (
          <Image
            src={currentSrc}
            alt={title || ""}
            fill
            sizes={sizes}
            className="object-cover"
            onError={onImageError}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={currentSrc}
            alt={title || ""}
            className="absolute inset-0 w-full h-full object-cover"
            onError={onImageError}
          />
        )
      ) : source.kind === "video" && !failed ? (
        /* Le navigateur affiche l'image située à l'instant du fragment #t.
           preload="metadata" ne télécharge que l'entête, pas la vidéo. */
        <video
          src={source.src}
          preload="metadata"
          muted
          playsInline
          aria-hidden
          tabIndex={-1}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          onError={() => setFailed(true)}
        />
      ) : (
        Placeholder
      )}

      {showPlayIcon && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="w-14 h-14 rounded-full bg-black/55 border border-white/25 backdrop-blur-sm flex items-center justify-center shadow-xl">
            <Play size={24} className="text-white fill-white ml-0.5" />
          </span>
        </div>
      )}
    </div>
  );
}
