import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/navigation";

const LINK =
  "underline decoration-current/35 decoration-1 underline-offset-[6px] transition-colors hover:decoration-current focus:outline-none focus-visible:ring-2 focus-visible:ring-current";

/** Adresse électronique et téléphone du secrétariat : les mêmes que dans le pied de page. */
async function Secretariat({ locale, className = "" }: { locale: string; className?: string }) {
  const t = await getTranslations({ locale, namespace: "TeamPage.secretariat" });
  const f = await getTranslations({ locale, namespace: "Footer.contact" });
  const email = f("email");
  const phone = f("phone");
  return (
    <div className={className}>
      <a href={`mailto:${email}`} className={`${LINK} break-all font-serif text-[1.35rem] font-medium sm:text-3xl`}>
        {email}
      </a>
      <div className="mt-6 flex flex-wrap gap-x-10 gap-y-4 text-base font-semibold">
        <a href={`tel:${phone}`} className={LINK}>
          {phone}
        </a>
        <Link href="/contact" className={`${LINK} inline-flex items-center gap-2`}>
          {t("form")}
          <ArrowRight size={17} aria-hidden />
        </Link>
      </div>
    </div>
  );
}

/** Fin de la page Équipe : une photo du centre au travail et le secrétariat. */
export default async function TeamContact({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "TeamPage" });
  return (
    <section aria-labelledby="secretariat" className="border-t border-border text-foreground dark:border-white/15 lg:grid lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)]">
      <figure className="relative aspect-[3/2] lg:aspect-auto lg:min-h-[620px]">
        <Image src="/images/hero/surlaClinique.jpg" alt={t("photos.dialogueAlt")} fill sizes="(max-width: 1023px) 100vw, 45vw" className="object-cover object-[60%_50%]" />
      </figure>
      <div className="flex flex-col justify-center px-6 py-16 lg:px-20 lg:py-24">
        <h2 id="secretariat" className="max-w-[16ch] text-balance font-serif text-4xl font-semibold leading-[1.08] tracking-[-0.02em] lg:text-6xl">
          {t("secretariat.title")}
        </h2>
        <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-muted-foreground">{t("secretariat.text")}</p>
        <Secretariat locale={locale} className="mt-10" />
      </div>
    </section>
  );
}

/** Aucun membre enregistré : la photo de groupe tient la place du mur. */
export async function TeamEmpty({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "TeamPage" });
  return (
    <div id="annuaire" className="scroll-mt-20 lg:grid lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)]">
      <div className="flex flex-col justify-center px-6 pb-12 pt-10 text-foreground lg:py-20 lg:pl-12 lg:pr-16">
        <h1 className="font-serif text-3xl font-semibold tracking-[-0.015em]">{t("title")}</h1>
        <p className="mt-6 max-w-[14ch] text-balance font-serif text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.025em] lg:text-[clamp(3rem,4.6vw,4.75rem)]">
          {t("empty.title")}
        </p>
        <p className="mt-6 max-w-[44ch] text-lg leading-relaxed text-muted-foreground">{t("empty.text")}</p>
        <Secretariat locale={locale} className="mt-10" />
      </div>
      <figure className="relative aspect-[4/3] bg-[#052E16] lg:aspect-auto">
        <Image src="/images/hero/profKenedyWithEtudiant2.jpeg" alt={t("photos.groupAlt")} fill priority sizes="(max-width: 1023px) 100vw, 55vw" className="object-cover" />
      </figure>
    </div>
  );
}
