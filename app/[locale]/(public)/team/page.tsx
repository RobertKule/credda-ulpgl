// app/[locale]/team/page.tsx
import type { Metadata } from "next";
import { localePageMetadata } from "@/lib/page-metadata";
import { sql } from "@/lib/db";
import { Users, Mail, Linkedin, SearchX, Twitter, Facebook, Youtube, MessageCircle, Globe, Music } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import EditorialPageHero from "@/components/shared/EditorialPageHero";
import StandardGlobalCTA from "@/components/shared/StandardGlobalCTA";
import { ScrollReveal } from "@/components/shared/ScrollReveal";

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return localePageMetadata(locale, "team");
}

export default async function TeamPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'TeamPage' });
  const t_cta = await getTranslations({ locale, namespace: 'HomePage.cta' });

  interface MemberPageSqlResult {
    id: string;
    name: string;
    slug: string;
    image?: string | null;
    email?: string | null;
    facebook?: string | null;
    linkedin?: string | null;
    twitter?: string | null;
    whatsapp?: string | null;
    youtube?: string | null;
    website?: string | null;
    tiktok?: string | null;
    order: number;
    translations: { role: string; bio: string }[];
  }

  const members = (await sql`
    SELECT m.*, 
      (SELECT json_agg(t) FROM "MemberTranslation" t WHERE t."memberId" = m.id AND t.language = ${locale}) as translations
    FROM "Member" m
    ORDER BY m."order" ASC
  `.catch(() => [])) as MemberPageSqlResult[];

  const count = members.length;

  return (
    <main className="min-h-screen bg-background pb-0 selection:bg-primary selection:text-primary-foreground">

      {/* ══════════════════════════════════════════════════════════════
          1. BANDEAU D'ENTRÉE
      ══════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-primary/[0.07] dark:bg-primary/10 pt-32 lg:pt-44 pb-20 lg:pb-28 rounded-b-[2.5rem]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,168,76,0.10),transparent_65%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.025)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px] opacity-50 pointer-events-none" />

        <div className="container mx-auto px-6 relative z-10 flex flex-col items-center text-center">
          <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">
            {t('header.badge')}
          </span>

          <div className="mt-6 max-w-4xl">
            <h1
              className="text-3xl md:text-5xl lg:text-[3.5rem] font-serif font-bold text-foreground leading-[1.15] tracking-tight"
              dangerouslySetInnerHTML={{
                __html: (t.raw('header.title') as string).replace(
                  "<span>",
                  '<span class="text-primary italic font-normal">'
                )
              }}
            />
          </div>

          <p className="mt-7 max-w-2xl text-sm md:text-base text-muted-foreground font-light leading-relaxed">
            {t('header.description')}
          </p>

          {/* Effectif réel du centre */}
          {count > 0 && (
            <span className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-xs font-bold shadow-lg shadow-primary/20">
              <Users size={14} aria-hidden />
              {t('stats.members', { count })}
            </span>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          2. ANNUAIRE
      ══════════════════════════════════════════════════════════════ */}
      <section className="py-20 lg:py-28 px-6">
        <div className="container mx-auto">
          {count > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {members.map((member, i) => {
                const content = member.translations?.[0] || { role: "", bio: "" };
                return (
                  <ScrollReveal key={member.id} delay={(i % 4) * 0.08} className={i % 2 === 1 ? "lg:mt-12" : ""}>
                    <MemberCard member={member} content={content} locale={locale} index={i} />
                  </ScrollReveal>
                );
              })}
            </div>
          ) : (
            <div className="py-40 text-center border border-dashed border-border/50 rounded-2xl bg-muted/10">
               <SearchX size={64} className="mx-auto text-muted-foreground/20 mb-8" />
               <h2 className="text-2xl font-serif font-bold text-foreground mb-4">{t('empty.title')}</h2>
               <p className="text-muted-foreground font-light max-w-sm mx-auto">{t('empty.description')}</p>
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          3. APPEL FINAL COMMUN
      ══════════════════════════════════════════════════════════════ */}
      <StandardGlobalCTA 
        title={(t_cta.raw('title') as string).replace(/<span>|<\/span>/g, '')}
        subtitle={t_cta('collaboration')}
        buttonText={t_cta('partner')}
        href="/contact"
        bgImage="/images/home/cta.jpg"
      />
    </main>
  );
}

/* Teintes alternées, reprises des deux accents de la charte. */
const TINTS = [
  "bg-primary/20 dark:bg-primary/15",
  "bg-[#C9A84C]/25 dark:bg-[#C9A84C]/15",
  "bg-primary/12 dark:bg-primary/10",
  "bg-[#C9A84C]/15 dark:bg-[#C9A84C]/10",
];

function MemberCard({
  member,
  content,
  locale,
  index,
}: {
  member: any;
  content: any;
  locale: string;
  index: number;
}) {
  const socials = [
    member.email && { href: `mailto:${member.email}`, Icon: Mail, label: "Email", external: false },
    member.linkedin && { href: member.linkedin, Icon: Linkedin, label: "LinkedIn", external: true },
    member.twitter && { href: member.twitter, Icon: Twitter, label: "X", external: true },
    member.facebook && { href: member.facebook, Icon: Facebook, label: "Facebook", external: true },
    member.whatsapp && {
      href: `https://wa.me/${member.whatsapp.replace(/[^0-9]/g, "")}`,
      Icon: MessageCircle,
      label: "WhatsApp",
      external: true,
    },
    member.youtube && { href: member.youtube, Icon: Youtube, label: "YouTube", external: true },
    member.tiktok && { href: member.tiktok, Icon: Music, label: "TikTok", external: true },
    member.website && { href: member.website, Icon: Globe, label: "Site", external: true },
  ].filter(Boolean) as { href: string; Icon: any; label: string; external: boolean }[];

  return (
    <div
      className={`group rounded-2xl p-2 transition-transform duration-500 hover:-translate-y-1.5 ${
        TINTS[index % TINTS.length]
      }`}
    >
      {/* Le nom et la fonction sont portés par le portrait lui-même */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted/40">
        {member.image ? (
          <Image
            src={member.image.replace(/\\/g, "/").replace(/^public\//, "/")}
            alt={member.name}
            fill
            sizes="(max-width: 1024px) 50vw, 25vw"
            className="object-cover object-top transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted/30">
            <Users size={56} strokeWidth={0.5} className="text-muted-foreground/20" />
          </div>
        )}

        {/* Ombre de lecture */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

        {/* Lien vers la fiche, en dessous des icônes dans l'ordre d'empilement */}
        <Link
          href={`/${locale}/team/${member.slug}`}
          aria-label={member.name}
          className="absolute inset-0 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset rounded-xl"
        />

        <div className="absolute inset-x-0 bottom-0 z-20 px-4 pb-4 pointer-events-none">
          <h2 className="text-sm sm:text-base font-semibold text-white leading-snug" title={member.name}>
            {member.name}
          </h2>
          {content.role && (
            <p className="mt-0.5 text-[12px] text-white/65 leading-snug line-clamp-2" title={content.role}>
              {content.role}
            </p>
          )}

          {/* Canaux renseignés, révélés au survol */}
          {socials.length > 0 && (
            <div className="pointer-events-auto mt-0 flex max-h-0 items-center gap-3 overflow-hidden opacity-0 transition-all duration-500 group-hover:mt-3 group-hover:max-h-10 group-hover:opacity-100 group-focus-within:mt-3 group-focus-within:max-h-10 group-focus-within:opacity-100">
              {socials.map(({ href, Icon, label, external }) => (
                <a
                  key={label}
                  href={href}
                  title={label}
                  aria-label={`${member.name} — ${label}`}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="text-white/70 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
