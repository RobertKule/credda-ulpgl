"use client";

import { useState } from "react";
import SafeImage from "@/components/ui/SafeImage";

const TITLES = /^(dr|prof|professeur|me|maître|hon|honorable|m|mr|mme|mrs|ms|mlle|ass|ir|msc|phd)\.?$/i;

/** Initiales d'un nom, sans ses titres : « Me Nadine SAYIBA » donne « NS ». */
export function initials(name: string): string {
  const words = name.split(/\s+/).filter((w) => w && !TITLES.test(w));
  return words
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

/**
 * Le visage d'un membre, qui remplit son cadre. Sans photo, ou si elle ne se
 * charge pas, ses initiales, jamais une photo de bureau à la place de quelqu'un.
 */
export default function Face({
  name,
  image,
  sizes,
  alt = "",
  eager = false,
  onNatural,
}: {
  name: string;
  image: string | null;
  sizes: string;
  alt?: string;
  eager?: boolean;
  onNatural?: (width: number, height: number) => void;
}) {
  const [errors, setErrors] = useState(0);
  // Une photo hébergée ailleurs n'est demandée qu'une fois ; une photo locale est retentée sans l'optimiseur.
  const broken = image !== null && errors >= (/^(https?:)?\/\//i.test(image) ? 1 : 2);

  const photo = image !== null && !broken;

  return (
    <>
      {/* Les initiales restent sous la photo : le cadre n'est jamais vide pendant un chargement lent. */}
      <span
        role={!photo && alt ? "img" : undefined}
        aria-label={!photo && alt ? alt : undefined}
        aria-hidden={photo || !alt ? true : undefined}
        className="absolute inset-0 flex items-center justify-center bg-[#14532D] font-serif text-[#86EFAC] [container-type:size]"
      >
        <span aria-hidden className="text-[38cqmin] font-medium leading-none">
          {initials(name)}
        </span>
      </span>
      {photo && (
        <SafeImage
          src={image}
          alt={alt}
          fill
          sizes={sizes}
          priority={eager}
          className="object-cover object-top"
          onError={() => setErrors((n) => n + 1)}
          onLoad={(e) => onNatural?.(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
        />
      )}
    </>
  );
}
