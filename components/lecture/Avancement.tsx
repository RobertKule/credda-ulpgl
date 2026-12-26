"use client";

import { useEffect, useRef } from "react";
import styles from "./lecture.module.css";

/** Tranche verte au bord gauche de l'écran : elle descend avec la lecture du texte. */
export default function Avancement({ cible }: { cible: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const texte = document.getElementById(cible);
    if (!texte) return;
    let image = 0;
    const mesurer = () => {
      image = 0;
      const r = texte.getBoundingClientRect();
      const part = (window.innerHeight * 0.75 - r.top) / Math.max(r.height, 1);
      if (ref.current) ref.current.style.transform = `scaleY(${Math.min(1, Math.max(0, part)).toFixed(4)})`;
    };
    const demander = () => {
      image ||= requestAnimationFrame(mesurer);
    };
    mesurer();
    window.addEventListener("scroll", demander, { passive: true });
    window.addEventListener("resize", demander);
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener("scroll", demander);
      window.removeEventListener("resize", demander);
    };
  }, [cible]);

  return <span ref={ref} aria-hidden className={styles.avancement} />;
}
