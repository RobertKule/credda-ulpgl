"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import NomVoyageur, { NOM, NOM_FINAL, useTrajet } from "@/components/home/NomVoyageur";

const LINK = "text-white/80 underline-offset-4 transition-colors hover:text-white hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-white";

export default function Footer() {
  const t = useTranslations("Footer");
  const voyage = useTrajet() !== null;
  const expertise = t.raw("expertise.items") as string[];
  const resources = t.raw("resources.items") as { label: string; href: string }[];

  return (
    <footer className="relative isolate overflow-hidden bg-[#0A2A18] px-6 pt-20 transition-colors duration-500 dark:bg-[#050A07] text-white lg:px-12 lg:pt-28">
      <NomVoyageur final className="text-white dark:text-[#1D6B40]" />
      <div className="grid gap-x-12 gap-y-14 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="max-w-[30ch] font-serif text-2xl font-medium leading-snug lg:text-3xl">{t("identity.description")}</p>
          <a href={`mailto:${t("contact.email")}`} className="mt-8 inline-block break-all text-lg underline decoration-white/40 decoration-1 underline-offset-[6px] transition-colors hover:decoration-white">
            {t("contact.email")}
          </a>
        </div>

        <div className="lg:col-span-3">
          <h2 className="font-semibold">{t("expertise.title")}</h2>
          <ul className="mt-5 space-y-3 text-[15px]">
            {expertise.map((item) => (
              <li key={item}>
                <Link href="/publications" className={LINK}>{item}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className="font-semibold">{t("resources.title")}</h2>
          <ul className="mt-5 space-y-3 text-[15px]">
            {resources.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className={LINK}>{item.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/login" className={LINK}>{t("resources.admin")}</Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h2 className="font-semibold">{t("contact.title")}</h2>
          <address className="mt-5 space-y-3 text-[15px] not-italic text-white/80">
            <p>
              {t("contact.address.line1")}
              <br />
              {t("contact.address.line2")}
            </p>
            <p><a href={`tel:${t("contact.phone")}`} className={LINK}>{t("contact.phone")}</a></p>
            <p><a href={t("contact.website")} target="_blank" rel="noopener noreferrer" className={LINK}>{t("contact.website").replace("https://", "")}</a></p>
          </address>
        </div>
      </div>

      <div className="mt-20 flex flex-wrap items-baseline gap-x-8 gap-y-2 text-sm text-white/75 lg:mt-28">
        <p>{t("bottom.copyright", { year: new Date().getFullYear() })}</p>
        <Link href="/legal" className={LINK}>{t("bottom.legal")}</Link>
        <Link href="/privacy" className={LINK}>{t("bottom.privacy")}</Link>
        <p className="lg:ml-auto">{t("bottom.affiliation")}</p>
      </div>

      {/* Le nom, d'un bord à l'autre. La marge basse laisse la place au bandeau d'annonces. */}
      <p aria-hidden className="-mx-6 mt-6 pb-12 text-white dark:text-[#1D6B40] lg:-mx-12">
        {/* Sur l'accueil, la copie en voyage vient se poser ici. */}
        <span id={NOM_FINAL} className={`${NOM} ${voyage ? "opacity-0" : ""}`}>CREDDA</span>
      </p>
    </footer>
  );
}
