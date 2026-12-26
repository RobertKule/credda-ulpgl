"use client";

import { useEffect, useState } from "react";
import type { Entree } from "./mise-en-page";
import styles from "./lecture.module.css";

function Liste({ entrees, actif }: { entrees: Entree[]; actif?: string }) {
  return (
    <ol>
      {entrees.map((e) => (
        <li key={e.id} data-niveau={e.niveau}>
          <a href={`#${encodeURIComponent(e.id)}`} aria-current={actif === e.id ? "location" : undefined}>
            {e.texte}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Sommaire en marge : la partie en cours de lecture est signalée. */
export function SommaireMarge({ entrees, titre }: { entrees: Entree[]; titre: string }) {
  const [actif, setActif] = useState<string>();

  useEffect(() => {
    let image = 0;
    const chercher = () => {
      image = 0;
      const seuil = window.innerHeight * 0.3;
      const passes = entrees.filter((e) => (document.getElementById(e.id)?.getBoundingClientRect().top ?? Infinity) < seuil);
      setActif(passes.at(-1)?.id);
    };
    const demander = () => {
      image ||= requestAnimationFrame(chercher);
    };
    demander();
    window.addEventListener("scroll", demander, { passive: true });
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener("scroll", demander);
    };
  }, [entrees]);

  return (
    <nav aria-label={titre} className={styles.sommaire}>
      <p>{titre}</p>
      <Liste entrees={entrees} actif={actif} />
    </nav>
  );
}

/** Même sommaire sur téléphone : replié, il s'ouvre sans JavaScript. */
export function SommairePliant({ entrees, titre }: { entrees: Entree[]; titre: string }) {
  return (
    <details className={styles.pliant}>
      <summary>{titre}</summary>
      <Liste entrees={entrees} />
    </details>
  );
}
