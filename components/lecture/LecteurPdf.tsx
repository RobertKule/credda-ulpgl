"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from "pdfjs-dist";
import styles from "./pdf.module.css";

type Etat = "repos" | "charge" | "pret" | "echec";

/** Une page dessinée à la largeur demandée. Son texte est aussi donné aux lecteurs d'écran. */
function Feuille({ doc, numero, largeur, muette }: { doc: PDFDocumentProxy; numero: number; largeur: number; muette?: boolean }) {
  const toile = useRef<HTMLCanvasElement>(null);
  const [texte, setTexte] = useState("");
  const [forme, setForme] = useState(1.414);

  useEffect(() => {
    if (!largeur) return;
    let fini = false;
    let arreter = () => {};
    (async () => {
      const page = await doc.getPage(numero);
      const base = page.getViewport({ scale: 1 });
      if (fini || !toile.current) return;
      setForme(base.height / base.width);
      // Au-delà de deux points par pixel, l'image pèse en mémoire sans gain visible.
      const viewport = page.getViewport({ scale: (largeur * Math.min(window.devicePixelRatio || 1, 2)) / base.width });
      // Dessin à part, puis copie : la page affichée ne clignote pas en blanc.
      const brouillon = document.createElement("canvas");
      brouillon.width = Math.round(viewport.width);
      brouillon.height = Math.round(viewport.height);
      const dessin = page.render({ canvas: brouillon, viewport });
      arreter = () => dessin.cancel();
      await dessin.promise;
      if (fini || !toile.current) return;
      toile.current.width = brouillon.width;
      toile.current.height = brouillon.height;
      toile.current.getContext("2d")?.drawImage(brouillon, 0, 0);
      if (muette) return;
      const contenu = await page.getTextContent();
      if (!fini) setTexte(contenu.items.map((i) => ("str" in i ? i.str + (i.hasEOL ? "\n" : "") : "")).join(""));
    })().catch(() => {}); // dessin annulé par un changement de page ou de largeur
    return () => {
      fini = true;
      arreter();
    };
  }, [doc, numero, largeur, muette]);

  return (
    <>
      <canvas ref={toile} aria-hidden style={{ width: largeur || "100%", aspectRatio: `1 / ${forme}` }} />
      {!muette && <p className="sr-only">{texte}</p>}
    </>
  );
}

/**
 * Le PDF joint, lisible sans quitter l'article.
 *
 * Sur ordinateur, la première page s'affiche quand on s'en approche. Sur
 * téléphone ou connexion lente, rien n'est téléchargé avant l'appui. Sans
 * JavaScript, ou si la lecture échoue, les liens directs restent.
 */
export default function LecteurPdf({ url }: { url: string }) {
  const t = useTranslations("PublicationDetailPage.document");
  const locale = useLocale();
  const boite = useRef<HTMLElement>(null);
  const cadre = useRef<HTMLDivElement>(null);
  const tache = useRef<PDFDocumentLoadingTask | null>(null);
  const [etat, setEtat] = useState<Etat>("repos");
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [ouvert, setOuvert] = useState(false);
  const [numero, setNumero] = useState(1);
  const [grand, setGrand] = useState(false);
  const [largeur, setLargeur] = useState(0);
  const [poids, setPoids] = useState<number | null>(null);

  const charger = async () => {
    if (tache.current) return;
    setEtat("charge");
    try {
      // Version compatible avec les navigateurs de téléphones plus anciens.
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
      tache.current = pdfjs.getDocument({ url });
      setDoc(await tache.current.promise);
      setEtat("pret");
    } catch {
      tache.current = null;
      setEtat("echec");
    }
  };
  const chargerRef = useRef(charger);

  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const vue = new IntersectionObserver(
      ([entree]) => {
        if (!entree.isIntersecting) return;
        vue.disconnect();
        const reseau = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
        const leger = reseau?.saveData || /2g|3g/.test(reseau?.effectiveType ?? "");
        if (window.matchMedia("(min-width: 1024px)").matches && !leger) void chargerRef.current();
        else
          fetch(url, { method: "HEAD" })
            .then((r) => r.ok && setPoids(Number(r.headers.get("content-length")) || null))
            .catch(() => {});
      },
      { rootMargin: "200px" }
    );
    vue.observe(el);
    return () => {
      vue.disconnect();
      void tache.current?.destroy();
      tache.current = null;
    };
  }, [url]);

  useEffect(() => {
    const el = cadre.current;
    if (!el) return;
    const mesure = new ResizeObserver(([e]) => setLargeur(Math.floor(e.contentRect.width)));
    mesure.observe(el);
    return () => mesure.disconnect();
  }, [ouvert]);

  const lire = () => {
    setOuvert(true);
    void charger();
  };
  const fermer = () => {
    setOuvert(false);
    setGrand(false);
    setNumero(1);
    boite.current?.scrollIntoView({ block: "nearest" });
  };
  const aller = (n: number) => {
    setNumero(n);
    cadre.current?.scrollTo({ left: 0 });
    // Le haut de la nouvelle page doit être visible.
    if (boite.current && boite.current.getBoundingClientRect().top < 0) boite.current.scrollIntoView({ block: "start" });
  };

  const total = doc?.numPages ?? 0;
  const telecharger = /\.supabase\.co\/storage\//.test(url) ? `${url}${url.includes("?") ? "&" : "?"}download=` : url;
  const taille = poids ? t("size", { size: (poids / 1048576).toLocaleString(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) }) : null;

  const liens = (
    <>
      <a href={url} target="_blank" rel="noopener noreferrer">
        {t("open")}
      </a>
      <a href={telecharger} target="_blank" rel="noopener noreferrer">
        {t("download")}
      </a>
    </>
  );

  return (
    <section ref={boite} aria-label={t("title")} className={styles.boite} data-ouvert={ouvert || undefined}>
      {ouvert ? (
        <>
          <div className={styles.barre}>
            <div className={styles.pages}>
              <button type="button" onClick={() => aller(numero - 1)} disabled={numero <= 1}>
                {t("previous")}
              </button>
              <span aria-live="polite">{total ? t("page", { page: numero, total }) : t("loading")}</span>
              <button type="button" onClick={() => aller(numero + 1)} disabled={numero >= total}>
                {t("next")}
              </button>
            </div>
            <button type="button" aria-pressed={grand} onClick={() => setGrand((v) => !v)} disabled={!doc}>
              {t(grand ? "smaller" : "larger")}
            </button>
            <button type="button" onClick={fermer}>
              {t("close")}
            </button>
          </div>
          <div ref={cadre} className={styles.cadre} data-grand={grand || undefined} tabIndex={grand ? 0 : undefined}>
            {doc ? (
              <Feuille doc={doc} numero={numero} largeur={grand ? Math.round(largeur * (largeur < 600 ? 2.2 : 1.6)) : largeur} />
            ) : (
              <p className={styles.attente} role="status">
                {etat === "echec" ? t("error") : t("loading")}
              </p>
            )}
          </div>
          <div className={styles.liens}>{liens}</div>
        </>
      ) : (
        <>
          <button type="button" className={styles.apercu} onClick={lire} tabIndex={-1} aria-hidden>
            <span ref={cadre} className={styles.couverture}>
              {doc ? <Feuille doc={doc} numero={1} largeur={largeur} muette /> : <span className={styles.vierge}>PDF</span>}
            </span>
          </button>
          <div className={styles.infos}>
            <h2>{t("title")}</h2>
            {(total > 0 || taille) && <p>{total > 0 ? t("pages", { count: total }) : taille}</p>}
            {etat === "echec" && <p role="status">{t("error")}</p>}
            <button type="button" className={styles.lire} onClick={lire}>
              {t("read")}
            </button>
            <div className={styles.liens}>{liens}</div>
          </div>
        </>
      )}
    </section>
  );
}
