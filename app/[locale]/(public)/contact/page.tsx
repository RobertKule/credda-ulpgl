import { getTranslations } from "next-intl/server";
import { Mail, Phone, MapPin, Clock, ArrowUpRight } from "lucide-react";
import React from "react";
import Image from "next/image";
import ContactForm from "@/components/contact/ContactForm";
import ContactFaq, { FaqItem } from "@/components/contact/ContactFaq";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { Button } from "@/components/ui/button";

/** Met en valeur le mot placé entre <span> dans les traductions. */
function accentuate(raw: string, extra = "") {
  return raw.replace(
    "<span>",
    `<span class="text-primary italic font-normal ${extra}">`
  );
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'ContactPage' });

  const formTranslations = {
    fields: {
      name: { label: t('form.fields.name.label'), placeholder: t('form.fields.name.placeholder') },
      email: { label: t('form.fields.email.label'), placeholder: t('form.fields.email.placeholder') },
      subject: { label: t('form.fields.subject.label'), placeholder: t('form.fields.subject.placeholder') },
      requestType: {
        label: t('form.fields.requestType.label'),
        placeholder: t('form.fields.requestType.placeholder'),
        options: {
          collaboration: t('form.fields.requestType.options.collaboration'),
          research: t('form.fields.requestType.options.research'),
          clinic: t('form.fields.requestType.options.clinic'),
          publication: t('form.fields.requestType.options.publication'),
          event: t('form.fields.requestType.options.event'),
          other: t('form.fields.requestType.options.other')
        }
      },
      message: { label: t('form.fields.message.label'), placeholder: t('form.fields.message.placeholder') }
    },
    submit: t('form.submit'),
    submitting: t('form.submitting'),
    success: {
      title: t('form.success.title'),
      description: t('form.success.description'),
      button: t('form.success.button')
    },
    title: t('form.title'),
    secure: t('form.secure')
  };

  // Coordonnées réelles du centre, déjà présentes dans les traductions.
  const phone = t('info.items.phone.value');
  const email = t('info.items.email.value');

  const faqItems = t.raw('faq.items') as FaqItem[];

  return (
    <main className="min-h-screen bg-background pb-0 selection:bg-primary selection:text-primary-foreground">

      {/* ══════════════════════════════════════════════════════════════
          1. BLOC D'ENTRÉE — présentation éditoriale et formulaire côte à côte
      ══════════════════════════════════════════════════════════════ */}
      <section
        className="relative pt-32 lg:pt-44 pb-20 lg:pb-28 px-5 sm:px-6 overflow-hidden bg-gradient-to-b from-primary/10 via-background to-background dark:from-primary/15"
        id="form-section"
      >
        {/* Textures de fond, cohérentes avec les autres pages du site */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,168,76,0.10),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,168,76,0.15),transparent_70%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px] opacity-40 pointer-events-none" />
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-primary/10 blur-[140px] rounded-full pointer-events-none" />

        <div className="container mx-auto max-w-7xl relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-stretch">

            {/* ── Colonne éditoriale ── */}
            <ScrollReveal direction="right" className="lg:col-span-5 flex">
              <div className="relative w-full flex flex-col lg:pr-8">
                <div className="relative z-10 flex flex-col h-full">
                  <span className="self-start px-5 py-2 rounded-full border border-primary/20 bg-primary/10 text-[10px] font-black tracking-[0.25em] uppercase text-primary">
                    {t('header.badge')}
                  </span>

                  <h1
                    className="mt-8 text-4xl md:text-5xl xl:text-[3.4rem] font-serif font-bold text-foreground leading-[1.08] tracking-tight"
                    dangerouslySetInnerHTML={{ __html: accentuate(t.raw('header.title') as string) }}
                  />

                  <p className="mt-6 text-base lg:text-lg text-muted-foreground font-light leading-relaxed max-w-md">
                    {t('header.description')}
                  </p>

                  {/* Coordonnées : accès direct à chaque canal */}
                  <div className="mt-10 lg:mt-auto lg:pt-12 space-y-3">
                    <ContactChannel
                      icon={<MapPin size={18} />}
                      label={t('info.items.address.title')}
                      value={t('info.items.address.value')}
                      href="#carte"
                    />
                    <ContactChannel
                      icon={<Phone size={18} />}
                      label={t('info.items.phone.title')}
                      value={phone}
                      href={`tel:${phone.replace(/\s/g, "")}`}
                    />
                    <ContactChannel
                      icon={<Mail size={18} />}
                      label={t('info.items.email.title')}
                      value={email}
                      href={`mailto:${email}`}
                    />
                    <ContactChannel
                      icon={<Clock size={18} />}
                      label={t('info.items.hours.title')}
                      value={t('info.items.hours.value')}
                    />
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* ── Formulaire, inchangé dans son fonctionnement ── */}
            <ScrollReveal direction="left" delay={0.15} className="lg:col-span-7 flex">
              <div className="w-full">
                <ContactForm t={formTranslations} />
              </div>
            </ScrollReveal>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          2. QUESTIONS FRÉQUENTES
      ══════════════════════════════════════════════════════════════ */}
      <section className="py-20 lg:py-28 px-5 sm:px-6 bg-background" id="questions">
        <div className="container mx-auto max-w-4xl">
          <ScrollReveal className="flex flex-col items-center text-center space-y-4 mb-12 lg:mb-16">
            <h2
              className="text-3xl md:text-5xl font-serif font-bold text-foreground leading-[1.12] tracking-tight"
              dangerouslySetInnerHTML={{ __html: accentuate(t.raw('faq.title') as string, "block") }}
            />
            <p className="text-sm md:text-base text-muted-foreground font-light max-w-xl leading-relaxed">
              {t('faq.description')}
            </p>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <ContactFaq items={faqItems} />
          </ScrollReveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          3. NOUS TROUVER — repère géographique
      ══════════════════════════════════════════════════════════════ */}
      <section className="pt-20 lg:pt-28 bg-card/30 border-t border-border/30 relative" id="carte">
        <div className="container mx-auto px-6 max-w-3xl mb-12 lg:mb-16 flex flex-col items-center text-center space-y-5">
          <h2 className="text-3xl md:text-5xl font-serif font-bold text-foreground leading-[1.1]">
            Nous <span className="text-primary italic font-normal">Trouver</span>
          </h2>
          <p className="text-sm md:text-base text-muted-foreground font-light leading-relaxed">
            {t('map.description')}
          </p>
          <span className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-border/50 bg-background/60 backdrop-blur-sm text-xs font-medium text-foreground">
            <MapPin size={14} className="text-primary shrink-0" aria-hidden />
            {t('info.items.address.value')}
          </span>
        </div>

        {/* Carte interactive pleine largeur */}
        <div className="w-full h-[420px] md:h-[520px] lg:h-[640px] bg-muted/50 border-y border-border/50 relative z-10 shadow-inner">
          <iframe
            title={t('map.title')}
            src={`https://maps.google.com/maps?q=${encodeURIComponent("ULPGL Campus Salomon, Himbi, Goma")}&t=h&z=18&hl=${locale}&output=embed`}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-full"
          />
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          4. APPEL FINAL
      ══════════════════════════════════════════════════════════════ */}
      <section className="py-20 lg:py-28 px-5 sm:px-6 bg-background">
        <div className="container mx-auto max-w-7xl">
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-tr-[3.5rem] rounded-bl-[3.5rem] rounded-tl-lg rounded-br-lg border border-primary/15 bg-gradient-to-br from-primary/10 via-card/60 to-background px-6 pt-20 lg:pt-28 pb-0 text-center">
              <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px] opacity-50 pointer-events-none" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-primary/15 blur-[130px] rounded-full pointer-events-none" />

              <div className="relative z-10 flex flex-col items-center gap-8">
                <h2
                  className="text-3xl md:text-5xl lg:text-6xl font-serif font-bold text-foreground max-w-4xl leading-[1.12] tracking-tight"
                  dangerouslySetInnerHTML={{ __html: accentuate(t.raw('cta.title') as string) }}
                />

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <Button
                    asChild
                    className="group h-14 pl-8 pr-3 rounded-full bg-primary text-primary-foreground text-[11px] font-black tracking-[0.2em] uppercase hover:bg-primary/90 transition-colors shadow-xl shadow-primary/20"
                  >
                    <a href="#form-section">
                      {t('cta.button')}
                      <span className="ml-4 w-9 h-9 rounded-full bg-primary-foreground/15 flex items-center justify-center transition-transform duration-300 group-hover:rotate-45">
                        <ArrowUpRight size={16} />
                      </span>
                    </a>
                  </Button>

                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-2.5 h-14 px-6 rounded-full border border-border/50 bg-background/50 backdrop-blur-sm text-sm font-medium text-foreground hover:border-primary/40 hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Mail size={16} className="text-primary shrink-0" aria-hidden />
                    {email}
                  </a>
                </div>
              </div>

              {/* Deux vues du centre, cadrées comme une ouverture sur le terrain */}
              <div className="relative z-10 mt-16 lg:mt-20 -mb-20 lg:-mb-28 flex justify-center items-end gap-4 sm:gap-8 px-2">
                <div className="relative w-[44%] max-w-[300px] aspect-[3/4] rounded-2xl overflow-hidden border border-border/50 shadow-2xl shadow-black/20 rotate-[-4deg] translate-y-4">
                  <Image
                    src="/images/hero/seanceCredda.jpg"
                    alt=""
                    fill
                    sizes="(max-width: 768px) 44vw, 300px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent" />
                </div>
                <div className="relative w-[44%] max-w-[300px] aspect-[3/4] rounded-2xl overflow-hidden border border-border/50 shadow-2xl shadow-black/20 rotate-[4deg] translate-y-4">
                  <Image
                    src="/images/hero/onSiteCredda.jpeg"
                    alt=""
                    fill
                    sizes="(max-width: 768px) 44vw, 300px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent" />
                </div>
              </div>
            </div>
          </ScrollReveal>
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
