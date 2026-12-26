import Image from "next/image";
import { useTranslations } from "next-intl";

/** Le dessin de l'attente : le logo se remplit et trois points rebondissent. */
export function LoaderMark() {
  const t = useTranslations("loading");
  return (
    <>
      <span className="sr-only">{t("label")}…</span>
      <div aria-hidden className="chargement pointer-events-none fixed inset-0 z-[5] flex flex-col items-center justify-center gap-8">
        <div className="relative h-36 w-[7.125rem] lg:h-44 lg:w-[8.7rem]">
          <Image src="/logocredda.png" alt="" fill sizes="140px" loading="eager" className="object-contain opacity-20" />
          <Image src="/logocredda.png" alt="" fill sizes="140px" loading="eager" className="chargement-logo object-contain" />
        </div>
        <div className="flex gap-2.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="chargement-point h-3 w-3 rounded-full bg-[#166534] dark:bg-[#86EFAC]" style={{ animationDelay: `${i * 0.16}s` }} />
          ))}
        </div>
      </div>
    </>
  );
}

/**
 * Attente entre deux pages. Le dessin n'apparaît qu'après un court instant : une page
 * rapide ne le montre pas. L'en-tête reste visible et utilisable.
 */
export default function GlobalLoader() {
  return (
    <div role="status" className="min-h-screen">
      <LoaderMark />
    </div>
  );
}
