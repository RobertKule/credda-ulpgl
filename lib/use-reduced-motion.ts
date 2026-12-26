"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * À utiliser quand le mouvement réduit change la STRUCTURE affichée. Le premier
 * rendu du navigateur est alors identique à celui du serveur, puis la version
 * calme prend sa place ; le hook de framer-motion diffère dès le premier rendu
 * et casse la page.
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
