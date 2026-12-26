"use client";

import { useEffect, useState } from "react";
import { LoaderMark } from "@/components/shared/GlobalLoader";

/** Sans réponse après ce délai, on montre l'attente ; et on la retire si rien ne vient. */
const SHOW_AFTER = 450;
const GIVE_UP = 12000;

/** Le lien cliqué mène-t-il, dans cet onglet, à une autre page du site ? */
function leadsElsewhere(e: MouseEvent) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
  if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return false;
  const url = new URL(link.href, window.location.href);
  return url.origin === window.location.origin && url.pathname !== window.location.pathname && !/\/api\/|\.\w{2,5}$/.test(url.pathname);
}

/**
 * Sur une connexion lente, un clic peut rester quelques secondes sans effet, le temps que
 * la page suivante soit connue. Ce composant montre alors l'attente. À monter avec
 * `key={pathname}` : dès que l'adresse change, il repart à zéro.
 */
export default function ClickWait() {
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    let show = 0;
    let stop = 0;
    const reset = () => {
      window.clearTimeout(show);
      window.clearTimeout(stop);
      setWaiting(false);
    };
    const onClick = (e: MouseEvent) => {
      if (!leadsElsewhere(e)) return;
      reset();
      show = window.setTimeout(() => setWaiting(true), SHOW_AFTER);
      stop = window.setTimeout(reset, GIVE_UP);
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("pageshow", reset);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(stop);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("pageshow", reset);
    };
  }, []);

  if (!waiting) return null;
  return (
    <div role="status" className="fixed inset-0 z-[90] bg-background">
      <LoaderMark />
    </div>
  );
}
