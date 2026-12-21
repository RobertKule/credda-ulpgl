/**
 * Séparateur en vague entre deux sections.
 *
 * Posé dans la section colorée, il est rempli de la couleur de la section
 * voisine (par défaut le fond de page) : la vague « mord » sur la section.
 * `position` : "top" pour le bord haut, "bottom" pour le bord bas.
 */
export default function WaveDivider({
  position,
  className = "text-background",
}: {
  position: "top" | "bottom";
  className?: string;
}) {
  const isTop = position === "top";
  return (
    <svg
      className={`pointer-events-none absolute left-0 h-10 w-full sm:h-14 lg:h-20 ${
        isTop ? "top-0" : "bottom-0"
      } ${className}`}
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        fill="currentColor"
        d={
          isTop
            ? "M0,0 H1440 V28 C1200,84 960,84 720,48 C480,12 240,12 0,56 Z"
            : "M0,80 H1440 V52 C1200,-4 960,-4 720,32 C480,68 240,68 0,24 Z"
        }
      />
    </svg>
  );
}
