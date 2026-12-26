import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { getTranslations } from "next-intl/server";
import css from "./dossier.module.css";

/** L'arrivée : une chemise s'ouvre sur la première feuille (pour qui, pour quoi, comment). */
export default async function DossierHero({ locale }: { locale: string }) {
  const r = await getTranslations({ locale, namespace: "CliniqueRequest.hero" });
  const facts = r.raw("facts") as { k: string; v: string }[];

  return (
    <section className="px-3 pb-20 pt-8 sm:px-6 lg:px-10 lg:pb-28 lg:pt-10">
      <div className={`${css.scene} mx-auto grid max-w-[1360px] lg:grid-cols-2 lg:pt-12`}>
        {/* Rabat : la photo à l'intérieur, le nom à l'extérieur */}
        <div className={`${css.cover} relative z-10 h-48 sm:h-72 lg:h-auto`}>
          <div className={`${css.face} rounded-t-lg bg-[#166534] p-2.5 pb-0 lg:rounded-l-lg lg:rounded-tr-none lg:p-3 lg:pr-0`}>
            <div className="relative h-full overflow-hidden">
              <Image
                src="/images/foret.jpeg"
                alt={r("alt")}
                fill
                preload
                sizes="(min-width: 1440px) 680px, (min-width: 1024px) 50vw, 100vw"
                className="object-cover object-[50%_62%]"
              />
            </div>
          </div>
          <div aria-hidden className={`${css.face} ${css.outside} flex items-end rounded-lg bg-[#166534] p-8 lg:p-12`}>
            <span className="font-serif text-3xl font-semibold text-white lg:text-5xl">{r("cover")}</span>
          </div>
        </div>

        {/* Fond de la chemise, son onglet, et la feuille */}
        <div className="relative rounded-b-lg bg-[#166534] p-2.5 pt-0 lg:rounded-bl-none lg:rounded-r-lg lg:p-3 lg:pl-0">
          <p className="absolute bottom-full right-0 hidden h-12 items-center rounded-t-lg bg-[#166534] px-7 text-base font-medium text-white lg:flex">
            {r("tab")}
          </p>
          <div className={`${css.paper} flex h-full flex-col justify-between px-5 py-7 sm:px-10 sm:py-10 lg:min-h-[36rem] lg:px-14 lg:py-10`}>
            <h1 className="text-balance font-serif text-[clamp(1.9rem,1.1rem+2.5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.025em]">
              {r("title")}
            </h1>
            <div>
              <dl className="mt-8 border-t border-[var(--edge)]">
                {facts.map((f) => (
                  <div key={f.k} className="grid gap-x-6 gap-y-0.5 border-b border-[var(--edge)] py-3.5 sm:grid-cols-[8.5rem_1fr]">
                    <dt className="font-serif text-lg font-semibold text-[var(--mark)]">{f.k}</dt>
                    <dd className="text-base leading-relaxed lg:text-[17px]">{f.v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
                <a
                  href="#demande"
                  className="group inline-flex min-h-13 items-center gap-3 rounded-md bg-[#166534] px-6 text-base font-semibold text-white transition-colors hover:bg-[#14532D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mark)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]"
                >
                  {r("cta")}
                  <ArrowDown size={18} aria-hidden className="transition-transform group-hover:translate-y-1" />
                </a>
                <a
                  href="#etapes"
                  className="inline-flex min-h-11 items-center text-base font-semibold underline decoration-current/40 underline-offset-[6px] hover:decoration-current focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mark)]"
                >
                  {r("ctaSecondary")}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
