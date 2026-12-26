import Image from "next/image";
import { getTranslations } from "next-intl/server";
import ContactLetter from "@/components/contact/ContactLetter";
import CopyButton from "@/components/contact/CopyButton";
import MapOnDemand from "@/components/contact/MapOnDemand";
import { Link } from "@/navigation";

/* Coordonnées réelles du centre. */
const EMAIL = "creddaulpgl2006@gmail.com";
const PHONE = "+243 824 174 956";
/* Point exact du centre, donné sous forme de code plus Google : Google le résout
   lui-même, ce qui évite toute coordonnée approximative. */
const PLUS_CODE = "85RJ+8X";
const MAP_QUERY = encodeURIComponent(`${PLUS_CODE} Goma, République démocratique du Congo`);

const TITLE = "font-serif font-semibold leading-[1.02] tracking-[-0.03em] text-balance";
const DIRECT_LINK =
  "font-serif text-lg leading-snug underline decoration-white/40 decoration-1 underline-offset-[6px] transition-colors wrap-anywhere hover:decoration-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-[1.375rem]";

interface FaqItem {
  question: string;
  answer: string;
  link?: string;
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ContactPage" });
  const lines = t.raw("map.lines") as string[];
  const address = lines.join(", ");
  const faq = t.raw("faq.items") as FaqItem[];
  const copy = { label: t("direct.copy"), done: t("direct.copied") };

  // Le gabarit public fournit déjà l’élément <main>.
  return (
    <div className="bg-background">
      {/* ── La lettre, posée sur la table du centre ── */}
      <section className="relative z-10 bg-[#052E16] text-white dark:bg-[#03160A]">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_auto_1fr]">
          <div className="px-5 pb-9 pt-12 sm:px-8 lg:pb-12 lg:pl-12 lg:pr-10 lg:pt-16">
            <h1 className={`${TITLE} whitespace-nowrap text-[clamp(3rem,5.3vw,6.5rem)]`}>{t("title")}</h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-white/85">{t("intro")}</p>
          </div>

          {/* La photo glisse sous la feuille ; le bandeau incrusté en bas du cliché reste hors cadre */}
          <div className="relative aspect-[16/10] overflow-hidden lg:-mr-28 lg:aspect-[16/10]">
            <div className="absolute inset-x-0 top-0 h-[118%]">
              <Image src="/images/hero/seanceCredda.jpg" alt={t("photoAlt")} fill preload sizes="(min-width: 1024px) 52vw, 106vw" className="object-cover" />
            </div>
          </div>

          <div id="demande" className="relative -mt-14 scroll-mt-24 px-3 sm:px-8 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:-mb-28 lg:mt-14 lg:max-w-[900px] lg:pl-0 lg:pr-12">
            <ContactLetter address={address} email={EMAIL} />
          </div>

          <div className="px-5 pb-14 pt-14 sm:px-8 lg:pb-14 lg:pl-12 lg:pr-14 lg:pt-10">
            <h2 className="font-sans text-base font-semibold text-[#86EFAC]">{t("direct.title")}</h2>
            <dl className="mt-3 divide-y divide-white/20 border-t border-white/20">
              <Direct label={t("direct.email")} action={<CopyButton value={EMAIL} name={t("direct.copyEmail")} {...copy} />}>
                <a href={`mailto:${EMAIL}`} className={DIRECT_LINK}>{EMAIL}</a>
              </Direct>
              <Direct label={t("direct.phone")} action={<CopyButton value={PHONE.replace(/\s/g, "")} name={t("direct.copyPhone")} {...copy} />}>
                <a href={`tel:${PHONE.replace(/\s/g, "")}`} className={DIRECT_LINK}>{PHONE}</a>
              </Direct>
              <Direct label={t("direct.address")}>
                <a href="#carte" className={DIRECT_LINK}>{address}</a>
              </Direct>
              <Direct label={t("direct.hours")}>
                <span className="font-serif text-lg leading-snug sm:text-[1.375rem]">{t("direct.hoursValue")}</span>
              </Direct>
            </dl>
          </div>
        </div>
      </section>

      {/* ── Les réponses, toutes ouvertes : quatre questions se lisent d'un regard ── */}
      <section id="questions" className="scroll-mt-20 px-5 pb-20 pt-20 sm:px-8 lg:px-12 lg:pb-32 lg:pt-52">
        <h2 className={`${TITLE} text-4xl lg:text-6xl`}>{t("faq.title")}</h2>
        <dl className="mt-10 border-b border-foreground/20 lg:mt-14">
          {faq.map(({ question, answer, link }) => (
            <div key={question} className="grid gap-x-12 gap-y-2 border-t border-foreground/20 py-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:py-8">
              <dt className="font-serif text-xl font-semibold leading-snug lg:text-2xl">{question}</dt>
              <dd className="max-w-2xl text-base leading-relaxed text-foreground/85 lg:text-lg">
                {answer}
                {link && (
                  <>
                    {" "}
                    <Link href="/clinique#demande" className="font-semibold text-primary underline decoration-current/40 underline-offset-4 hover:decoration-current focus:outline-none focus-visible:ring-2 focus-visible:ring-current dark:text-[#86EFAC]">
                      {link}
                    </Link>
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Nous trouver : l'adresse d'abord, la carte si on la demande ── */}
      <section id="carte" className="grid scroll-mt-20 grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="px-5 pb-12 sm:px-8 lg:pb-16 lg:pl-12 lg:pr-10">
          <h2 className="font-sans text-base font-semibold text-primary dark:text-[#86EFAC]">{t("map.title")}</h2>
          <address className={`${TITLE} mt-4 text-[clamp(1.9rem,3.4vw,3.9rem)] not-italic`}>
            {lines.map((line) => (
              <span key={line} className="block">{line}</span>
            ))}
          </address>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-foreground/85">{t("map.description")}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
            <CopyButton value={address} name={t("direct.copyAddress")} {...copy} />
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${MAP_QUERY}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-base font-semibold underline decoration-foreground/50 underline-offset-[6px] transition-colors hover:decoration-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-current">
              {t("map.route")}
            </a>
          </div>
        </div>
        <MapOnDemand
          src={`https://maps.google.com/maps?q=${MAP_QUERY}&t=h&z=18&hl=${locale}&output=embed`}
          title={t("map.frame")}
          code={PLUS_CODE}
          note={t("map.code")}
          show={t("map.show")}
        />
      </section>
    </div>
  );
}

/** Un moyen de joindre le centre : libellé, valeur cliquable, copie. */
function Direct({ label, action, children }: { label: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 py-5">
      <dt className="text-[15px] text-white/80">{label}</dt>
      <dd className="col-start-1 mt-1">{children}</dd>
      {action && <dd className="col-start-2 row-span-2 row-start-1">{action}</dd>}
    </div>
  );
}
