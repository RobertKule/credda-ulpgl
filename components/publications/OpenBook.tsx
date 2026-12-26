"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight } from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import { Link } from "@/navigation";
import { TEXT_LINK } from "@/components/home/motion";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import type { LibraryDoc } from "./library";
import styles from "./publications.module.css";

type Turn = { from: number | null; dir: 1 | -1; id: number };

const PAPER = "bg-white dark:bg-[#0D1F12]";

function Photo({ doc, priority = false }: { doc: LibraryDoc; priority?: boolean }) {
  return <SafeImage src={doc.image} alt="" fill priority={priority} sizes="(max-width: 767px) 92vw, 580px" className="object-cover" />;
}

function TextPage({ doc, folio }: { doc: LibraryDoc; folio: string }) {
  const t = useTranslations("PublicationsPage");
  return (
    <div className="flex h-full flex-col p-6 sm:p-8 lg:p-12">
      <p className="text-[15px] leading-snug text-muted-foreground">
        <time dateTime={doc.iso}>{doc.date}</time>
        {doc.category && ` · ${doc.category}`}
      </p>
      <p className="mt-4 font-serif text-2xl font-semibold leading-[1.18] tracking-[-0.015em] text-foreground lg:mt-6 lg:text-[2rem]">{doc.title}</p>
      {doc.excerpt && <p className="mt-4 line-clamp-4 text-base leading-relaxed text-muted-foreground lg:mt-5 lg:text-[17px]">{doc.excerpt}</p>}
      <div className="mt-auto flex items-end justify-between gap-4 pt-6">
        <Link href={`/publications/${doc.id}`} className={`${TEXT_LINK} min-h-11 text-base! text-primary dark:text-[#86EFAC]`}>
          {t("book.read")}
          <ArrowRight size={18} aria-hidden />
        </Link>
        <span aria-hidden className="pb-2.5 font-serif text-[15px] tabular-nums text-muted-foreground">{folio}</span>
      </div>
    </div>
  );
}

function Cover() {
  const t = useTranslations("PublicationsPage.book");
  return (
    <div className="flex h-full flex-col justify-between border-[10px] border-[#166534] bg-[#166534] p-6 text-white outline-1 -outline-offset-[18px] outline-[#86EFAC]/60 lg:p-12">
      <span className="font-serif text-6xl font-semibold tracking-[-0.03em] lg:text-7xl">CREDDA</span>
      <span className="max-w-xs text-lg leading-snug">{t("cover")}</span>
    </div>
  );
}

/**
 * Les dernières parutions dans un livre qu'on feuillette. Sur ordinateur, une
 * double page : photo à gauche, texte à droite, et la feuille tourne autour du
 * pli. Sur téléphone, une seule page, qui tourne autour de son bord.
 *
 * La couverture s'ouvre en CSS seul : aucun JavaScript n'est nécessaire pour lire.
 */
export default function OpenBook({ docs }: { docs: LibraryDoc[] }) {
  const t = useTranslations("PublicationsPage.book");
  const reduced = usePrefersReducedMotion();
  const [page, setPage] = useState(0);
  const [moving, setTurn] = useState<Turn | null>({ from: null, dir: 1, id: 0 });
  const turn = reduced ? null : moving;
  const touch = useRef<{ x: number; y: number } | null>(null);
  const last = docs.length - 1;

  const go = (dir: 1 | -1) => {
    const next = page + dir;
    if (next < 0 || next > last) return;
    setTurn((v) => (reduced ? null : { from: page, dir, id: (v?.id ?? page * 2 + 1) + 1 }));
    setPage(next);
  };

  const from = turn?.from ?? null;
  const forward = turn?.dir !== -1;
  // Ce qu'on voit sous la feuille pendant qu'elle tourne.
  const wideLeft = turn && forward ? from : page;
  const smallPhoto = turn && !forward ? from : page;
  const under = turn && !forward && from !== null ? from : page;
  const folio = (i: number) => `${i + 1} / ${docs.length}`;

  const front = turn && (forward ? from : page);
  const back = turn && (forward ? page : (from ?? page));

  const nav =
    "inline-flex min-h-12 items-center gap-3 text-base font-semibold text-white underline decoration-transparent underline-offset-[6px] transition-colors hover:decoration-[#86EFAC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#86EFAC] aria-disabled:cursor-default aria-disabled:text-white/60 aria-disabled:hover:decoration-transparent";

  return (
    <section aria-labelledby="dernieres-parutions" className="relative mt-10 pb-10 lg:mt-14 lg:pb-14">
      <div aria-hidden className="absolute inset-x-0 bottom-0 top-24 bg-[#052E16] lg:top-40" />
      <h2 id="dernieres-parutions" className="sr-only">{t("title")}</h2>

      <div className="relative mx-auto max-w-[1312px] px-5 sm:px-8 lg:px-16">
        <div
          className={`${styles.book} ${turn?.id === 0 ? styles.opening : ""}`}
          onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
          onTouchEnd={(e) => {
            if (!touch.current) return;
            const dx = e.changedTouches[0].clientX - touch.current.x;
            const dy = e.changedTouches[0].clientY - touch.current.y;
            touch.current = null;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
          }}
        >
          <div className={`${styles.spread} ${PAPER}`}>
            <div className={styles.left}>
              {docs.map((doc, i) =>
                Math.abs(i - page) <= 1 || i === from ? (
                  <div key={doc.id} className={`absolute inset-0 ${i === smallPhoto ? "" : "max-md:invisible"} ${i === wideLeft ? "" : i === page && from === null ? "md:motion-safe:invisible" : "md:invisible"}`}>
                    <Photo doc={doc} priority={i === 0} />
                  </div>
                ) : null
              )}
            </div>
            <div className={styles.right} aria-live="polite">
              <TextPage doc={docs[under]} folio={folio(under)} />
            </div>
          </div>

          {turn && (
            <div key={turn.id} aria-hidden inert className={styles.stage}>
              {/* Double page */}
              <div
                className={`${styles.leaf} ${styles.wide} ${forward ? styles.forward : styles.backward} max-md:hidden`}
                onAnimationEnd={() => setTurn(null)}
              >
                <div className={`${styles.face} ${PAPER}`}>
                  {front === null ? <Cover /> : <TextPage doc={docs[front]} folio={folio(front)} />}
                </div>
                <div className={`${styles.face} ${styles.back} ${PAPER}`}>
                  <Photo doc={docs[back ?? 0]} />
                </div>
              </div>
              {/* Page simple */}
              <div
                className={`${styles.leaf} ${styles.single} ${forward ? styles.forward : styles.backward} md:hidden`}
                onAnimationEnd={() => setTurn(null)}
              >
                <div className={`${styles.face} ${PAPER}`}>
                  {front === null ? (
                    <Cover />
                  ) : (
                    <>
                      <div className={styles.left}><Photo doc={docs[front]} /></div>
                      <div className={styles.right}><TextPage doc={docs[front]} folio={folio(front)} /></div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {last > 0 && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 lg:mt-10">
            <p className="text-base text-white/85 max-md:w-full">{t("caption", { count: docs.length })}</p>
            <div className="flex gap-x-8 max-md:w-full max-md:justify-between">
              <button type="button" onClick={() => go(-1)} aria-disabled={page === 0} className={nav}>
                <ArrowLeft size={20} aria-hidden />
                {t("previous")}
              </button>
              <button type="button" onClick={() => go(1)} aria-disabled={page === last} className={nav}>
                {t("next")}
                <ArrowRight size={20} aria-hidden />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
