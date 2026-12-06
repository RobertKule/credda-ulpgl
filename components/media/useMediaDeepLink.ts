"use client";

import React from "react";

/** Nom du paramètre d'URL qui désigne le média ouvert. */
export const MEDIA_PARAM = "media";

/**
 * Relie l'état de la visionneuse à l'URL de la page.
 *
 * À l'arrivée, un identifiant présent dans l'URL ouvre directement le média
 * correspondant : le lien partagé fonctionne donc sans action supplémentaire.
 * Ensuite, chaque ouverture et chaque fermeture réécrit l'URL sans recharger
 * la page ni empiler d'entrées d'historique, afin que la barre d'adresse et le
 * bouton « Copier le lien » désignent toujours le média visible.
 */
export function useMediaDeepLink(
  openId: string | null,
  onDeepLink: (id: string) => void,
  /** Passer false tant que la liste des médias n'est pas disponible :
      la lecture de l'URL est alors différée au lieu d'être perdue. */
  ready: boolean = true
) {
  // L'appelant redéfinit sa fonction à chaque rendu : on la garde dans une
  // référence pour que l'effet de lecture ne dépende que du montage.
  const handler = React.useRef(onDeepLink);
  React.useEffect(() => {
    handler.current = onDeepLink;
  }, [onDeepLink]);

  const applied = React.useRef(false);

  React.useEffect(() => {
    if (applied.current || !ready) return;
    applied.current = true;
    const id = new URLSearchParams(window.location.search).get(MEDIA_PARAM);
    if (id) handler.current(id);
  }, [ready]);

  React.useEffect(() => {
    // Avant la lecture initiale, ne pas effacer le paramètre reçu.
    if (!applied.current) return;
    const url = new URL(window.location.href);
    const current = url.searchParams.get(MEDIA_PARAM);
    if (openId) {
      if (current === openId) return;
      url.searchParams.set(MEDIA_PARAM, openId);
    } else {
      if (current === null) return;
      url.searchParams.delete(MEDIA_PARAM);
    }
    window.history.replaceState(null, "", url.toString());
  }, [openId]);
}

/** URL absolue et partageable du média, construite côté navigateur. */
export function buildMediaShareUrl(
  locale: string,
  id: string | number
): string {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return `${origin}/${locale}/media-center?${MEDIA_PARAM}=${encodeURIComponent(String(id))}`;
}
