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
 * - Si le chargement échoue quand même, l'image de repli prend le relais.
 */
export default function SafeImage({
  src,
  fallbackSrc = DEFAULT_FALLBACK,
  alt,
  ...rest
}: Omit<ImageProps, "src"> & { src?: string | null; fallbackSrc?: string }) {
  const [failed, setFailed] = useState(false);
  const wanted = src ? normalize(src) : fallbackSrc;
  const current = failed ? fallbackSrc : wanted;
  const remote = /^(https?:)?\/\//i.test(current);

  return (
    <Image
      {...rest}
      alt={alt}
      src={current}
      unoptimized={remote || rest.unoptimized}
      onError={(e) => {
        if (!failed) setFailed(true);
        rest.onError?.(e);
      }}
    />
  );
}
