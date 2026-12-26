"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

const DEFAULT_FALLBACK = "/images/hero/bureauCredda.jpg";

/** Chemin d'image normalisé : barres obliques, préfixe « public/ » retiré. */
function normalize(src: string): string {
  const s = src.trim().replace(/\\/g, "/");
  if (/^(https?:)?\/\//i.test(s) || s.startsWith("data:")) return s;
  return "/" + s.replace(/^\/?public\//, "").replace(/^\/+/, "");
}

/**
 * Image qui ne casse jamais la page.
 *
 * - Les images hébergées ailleurs (Supabase, etc.) sont servies telles quelles :
 *   elles ne dépendent plus de la liste des domaines autorisés ni du délai de
 *   l'optimiseur (erreurs 400 / 504 en production). Elles sont déjà compressées
 *   à l'envoi.
 * - Si le chargement échoue quand même (y compris pour une image locale, quand
 *   l'optimiseur est indisponible), on retente sans optimiseur, puis l'image
 *   de repli prend le relais.
 */
export default function SafeImage({
  src,
  fallbackSrc = DEFAULT_FALLBACK,
  alt,
  ...rest
}: Omit<ImageProps, "src"> & { src?: string | null; fallbackSrc?: string }) {
  // 0 : chargement normal ; 1 : meme image sans l'optimiseur ; 2 : image de repli.
  const [stage, setStage] = useState(0);
  const wanted = src ? normalize(src) : fallbackSrc;
  const current = stage >= 2 ? fallbackSrc : wanted;
  const remote = /^(https?:)?\/\//i.test(current);
  const bypass = remote || stage >= 1;

  return (
    <Image
      {...rest}
      alt={alt}
      src={current}
      unoptimized={bypass || rest.unoptimized}
      onError={(e) => {
        // Une image distante ne passe pas par l'optimiseur : redemander la même adresse ne sert à rien.
        setStage((v) => (remote ? 2 : Math.min(v + 1, 2)));
        rest.onError?.(e);
      }}
    />
  );
}
