import { getTranslations } from "next-intl/server";
import { Mail, Phone, MapPin, Clock, ArrowUpRight } from "lucide-react";
import React from "react";
import ContactHero from "@/components/contact/ContactHero";
import ContactWizard from "@/components/contact/ContactWizard";
import ContactFaq, { FaqItem } from "@/components/contact/ContactFaq";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import WaveDivider from "@/components/shared/WaveDivider";

/* Carte : point exact du centre, donné sous forme de code plus Google.
   Google le résout lui-même, ce qui évite toute coordonnée approximative. */
const MAP_QUERY = "85RJ+8X Goma, République démocratique du Congo";

/** Met en valeur le mot placé entre <span> dans les traductions. */
function accentuate(raw: string, extra = "") {
  return raw.replace(
    "<span>",
    `<span class="text-primary italic font-normal ${extra}">`
  );
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ContactPage" });

  // Coordonnées réelles du centre : affichées une seule fois, dans la bande ci-dessous.
  const phone = t("info.items.phone.value");
  const email = t("info.items.email.value");
  const faqItems = t.raw("faq.items") as FaqItem[];

  return (
    <main className="min-h-screen bg-background selection:bg-primary selection:text-primary-foreground">
      {/* ── 1. HERO : deux images fixes, message qui change ── */}
      <ContactHero />

      {/* ── 2. COORDONNÉES : une seule fois, chaque canal à un clic ── */}
      <section className="relative z-10 -mt-12 px-5 sm:px-6 lg:-mt-16">
        <div className="container mx-auto max-w-6xl">
          <ScrollReveal>
            <div className="grid grid-cols-1 gap-3 rounded-3xl border border-border/50 bg-card p-3 shadow-xl shadow-black/10 sm:grid-cols-2 lg:grid-cols-4">
              <ContactChannel
                icon={<MapPin size={18} />}
                label={t("info.items.address.title")}
                value={t("info.items.address.value")}
                href="#carte"
              />
              <ContactChannel
                icon={<Phone size={18} />}
                label={t("info.items.phone.title")}
                value={phone}
                href={`tel:${phone.replace(/\s/g, "")}`}
              />
              <ContactChannel
                icon={<Mail size={18} />}
                label={t("info.items.email.title")}
                value={email}
                href={`mailto:${email}`}
              />
              <ContactChannel
                icon={<Clock size={18} />}
                label={t("info.items.hours.title")}
                value={t("info.items.hours.value")}
              />
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ── 3. FORMULAIRE EN ÉTAPES ── */}
      <section id="demande" className="scroll-mt-24 px-5 py-20 sm:px-6 lg:py-28">
        <div className="container mx-auto max-w-3xl">
          <h2 className="text-3xl font-serif font-bold text-foreground md:text-4xl">{t("form.title")}</h2>
          <p className="mb-10 mt-3 font-light leading-relaxed text-muted-foreground">{t("wizard.subtitle")}</p>
          <ContactWizard />
        </div>
      </section>

      {/* ── 4. QUESTIONS FRÉQUENTES : section teintée entre deux vagues ── */}
      <section
        id="questions"
        className="relative bg-gradient-to-b from-primary/[0.06] via-muted/40 to-primary/[0.06] px-5 py-28 shadow-[inset_0_28px_36px_-28px_rgba(0,0,0,0.12),inset_0_-28px_36px_-28px_rgba(0,0,0,0.12)] sm:px-6 lg:py-36"
      >
        <WaveDivider position="top" />
        <WaveDivider position="bottom" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(var(--color-primary,#166534)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]"
          aria-hidden
        />

        <div className="container relative mx-auto max-w-4xl">
          <ScrollReveal className="mb-12 flex flex-col items-center space-y-4 text-center lg:mb-16">
            <h2
              className="text-3xl font-serif font-bold leading-[1.12] tracking-tight text-foreground md:text-5xl"
              dangerouslySetInnerHTML={{ __html: accentuate(t.raw("faq.title") as string, "block") }}
            />
            <p className="max-w-xl text-sm font-light leading-relaxed text-muted-foreground md:text-base">
              {t("faq.description")}
            </p>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <ContactFaq items={faqItems} />
          </ScrollReveal>
        </div>
      </section>

      {/* ── 5. NOUS TROUVER : l'adresse est déjà dans la bande des coordonnées ── */}
      <section className="bg-background pt-16 lg:pt-24" id="carte">
        <div className="container mx-auto mb-10 flex max-w-3xl flex-col items-center gap-4 px-6 text-center lg:mb-14">
          <h2 className="text-3xl font-serif font-bold leading-[1.12] tracking-tight text-foreground md:text-5xl">
            {t("map.title")}
          </h2>
          <p className="text-sm font-light leading-relaxed text-muted-foreground md:text-base">
            {t("map.description")}
          </p>
        </div>

        {/* Vue satellite pleine largeur, centrée sur le centre de recherche */}
        <div className="h-[380px] w-full border-t border-border/50 bg-muted/40 md:h-[520px] lg:h-[600px]">
          <iframe
            title={t("map.title")}
            src={`https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&t=h&z=18&hl=${locale}&output=embed`}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full"
          />
        </div>
      </section>
    </main>
  );
}

/** Ligne de coordonnée : cliquable lorsqu'un canal direct existe. */
function ContactChannel({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <>
      <span className="shrink-0 w-11 h-11 rounded-xl bg-muted/60 dark:bg-muted/20 border border-border/50 flex items-center justify-center text-primary group-hover/chip:bg-primary group-hover/chip:text-primary-foreground group-hover/chip:border-primary transition-colors duration-300">
        {icon}
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
          {label}
        </span>
        <span className="block text-sm font-medium text-foreground leading-snug break-words">
          {value}
        </span>
      </span>
      {href && (
        <ArrowUpRight
          size={16}
          className="shrink-0 text-muted-foreground/40 group-hover/chip:text-primary group-hover/chip:translate-x-0.5 group-hover/chip:-translate-y-0.5 transition-all duration-300"
          aria-hidden
        />
      )}
    </>
  );

  const shell =
    "group/chip flex items-center gap-4 w-full p-3 pr-4 rounded-2xl bg-background/50 dark:bg-muted/10 border border-border/40 transition-colors duration-300";

  if (!href) {
    return <div className={shell}>{content}</div>;
  }

  return (
    <a
      href={href}
      aria-label={`${label} : ${value}`}
      className={`${shell} hover:border-primary/40 hover:bg-primary/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background`}
    >
      {content}
    </a>
  );
}
