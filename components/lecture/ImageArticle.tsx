"use client";

import { useEffect, useRef, useState } from "react";

type Props = Pick<React.ComponentProps<"img">, "src" | "alt" | "title" | "width" | "height">;

/**
 * Image placée par l'auteur, souvent hébergée sur un autre site. Si elle a
 * disparu là-bas, elle s'efface au lieu de laisser une icône cassée.
 */
export default function ImageArticle({ alt, ...reste }: Props) {
  const ref = useRef<HTMLImageElement>(null);
  const [perdue, setPerdue] = useState(false);

  // L'échec a pu se produire avant l'arrivée du JavaScript.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.currentSrc && !img.naturalWidth) img.src = img.currentSrc;
  }, []);

  if (perdue) return null;
  return (
    // Adresse libre : hors de portée de next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} {...reste} alt={alt || ""} loading="lazy" decoding="async" onError={() => setPerdue(true)} />
  );
}
