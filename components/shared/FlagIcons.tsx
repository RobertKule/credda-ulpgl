import React from "react";

/**
 * Drapeaux dessinés en SVG plutôt qu'en emoji.
 *
 * Les emoji de drapeaux ne sont pas rendus sous Windows : le système affiche
 * les deux lettres de l'indicatif régional (FR, GB, TZ) dans un cadre, ce qui
 * donnait un sélecteur de langue illisible. Ces tracés sont des formes
 * géométriques nationales, donc aucun fichier image n'est ajouté au projet.
 */
type FlagProps = { className?: string; title?: string };

const base = "shrink-0 rounded-[2px] shadow-sm ring-1 ring-black/10";

export function FlagFR({ className = "w-5", title = "Français" }: FlagProps) {
  return (
    <svg viewBox="0 0 60 40" className={`${base} ${className}`} role="img" aria-label={title}>
      <rect width="20" height="40" fill="#002395" />
      <rect x="20" width="20" height="40" fill="#FFFFFF" />
      <rect x="40" width="20" height="40" fill="#ED2939" />
    </svg>
  );
}

export function FlagGB({ className = "w-5", title = "English" }: FlagProps) {
  return (
    <svg viewBox="0 0 60 40" className={`${base} ${className}`} role="img" aria-label={title}>
      <rect width="60" height="40" fill="#012169" />
      <path d="M0 0 L60 40 M60 0 L0 40" stroke="#FFFFFF" strokeWidth="9" />
      <path d="M0 0 L60 40 M60 0 L0 40" stroke="#C8102E" strokeWidth="4" />
      <path d="M30 0 V40 M0 20 H60" stroke="#FFFFFF" strokeWidth="14" />
      <path d="M30 0 V40 M0 20 H60" stroke="#C8102E" strokeWidth="8" />
    </svg>
  );
}

export function FlagTZ({ className = "w-5", title = "Kiswahili" }: FlagProps) {
  return (
    <svg viewBox="0 0 60 40" className={`${base} ${className}`} role="img" aria-label={title}>
      <rect width="60" height="40" fill="#1EB53A" />
      <path d="M60 0 L60 40 L0 40 Z" fill="#00A3DD" />
      <path d="M0 40 L60 0" stroke="#FCD116" strokeWidth="13" />
      <path d="M0 40 L60 0" stroke="#000000" strokeWidth="7" />
    </svg>
  );
}

export const FLAGS: Record<string, React.FC<FlagProps>> = {
  fr: FlagFR,
  en: FlagGB,
  sw: FlagTZ,
};
