"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

/** Sources que next/image sait réduire : les nôtres. Tout autre hôte passe par une image simple. */
export function canOptimize(src: string): boolean {
  return /^\/(?!\/)/.test(src) || /^https:\/\/([^/]+\.supabase\.co|img\.youtube\.com)\//.test(src);
}

/**
 * Une photo de la médiathèque, toujours servie à la taille affichée.
 *
 * Les originaux pèsent jusqu'à 1,7 Mo : envoyés tels quels, ils laissaient des
 * cases blanches pendant de longues secondes. Si la version réduite échoue, on
 * essaie l'original, puis on le dit au lieu de laisser un vide.
 */
export default function Photo({
  src,
  alt,
  sizes,
  fit = "cover",
  first = false,
  className = "",
}: {
  src: string;
  alt: string;
  sizes: string;
  fit?: "cover" | "contain";
  /** Image visible dès l'arrivée : chargée sans attendre. */
  first?: boolean;
  className?: string;
}) {
  const t = useTranslations("MediaCenter");
  const [step, setStep] = useState<"small" | "original" | "failed">(canOptimize(src) ? "small" : "original");
  const fail = () => setStep((s) => (s === "small" ? "original" : "failed"));
  const img = useRef<HTMLImageElement>(null);
  // Une erreur survenue avant l'arrivée du JavaScript ne déclenche pas onError.
  useEffect(() => {
    const el = img.current;
    if (el?.complete && el.currentSrc && el.naturalWidth === 0) el.dispatchEvent(new Event("error"));
  }, [step]);
  const cls = `${fit === "cover" ? "object-cover" : "object-contain"} ${className}`;

  if (step === "failed") {
    return (
      <span className="absolute inset-0 flex items-center justify-center p-3 text-center text-sm text-white/75">
        {t("unavailable")}
      </span>
    );
  }
  if (step === "original") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img ref={img} src={src} alt={alt} loading="lazy" decoding="async" onError={fail} className={`absolute inset-0 h-full w-full ${cls}`} />
    );
  }
  return (
    <Image
      ref={img}
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={first ? "eager" : "lazy"}
      fetchPriority={first ? "high" : undefined}
      onError={fail}
      className={cls}
    />
  );
}
