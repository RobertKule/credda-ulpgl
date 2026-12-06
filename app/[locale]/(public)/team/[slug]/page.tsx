// app/[locale]/team/[slug]/page.tsx
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/navigation";
import { 
  Mail, 
  Linkedin, 
  ChevronLeft, 
  Users,
  GraduationCap,
  Microscope,
  Facebook,
  Twitter,
  Youtube,
  MessageCircle,
  Globe,
  Music
} from "lucide-react";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { Badge } from "@/components/ui/badge";
import ArticleMarkdown from "@/app/[locale]/(public)/publications/[slug]/ArticleMarkdown";

interface Props {
  params: Promise<{ slug: string; locale: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug, locale } = await params;
  const member = await db.member.findUnique({
    where: { slug }
  });

  if (!member) return { title: "Membre non trouvé" };

  return {
    title: `${member.name} | CREDDA`,
    description: `Profil de ${member.name}, expert au CREDDA.`
  };
}

export default async function MemberDetailPage({ params }: Props) {
  const { slug, locale } = await params;
  const t = await getTranslations({ locale, namespace: 'TeamPage' });

  const member = await db.member.findUnique({
    where: { slug },
    include: {
      translations: {
        where: { language: locale }
      }
    }
  });

  if (!member) notFound();

  const content = member.translations[0] || { role: "", bio: "" };
  const image = member.image?.replace(/\\/g, "/").replace(/^public\//, "/");

  // Seuls les canaux réellement renseignés sont proposés.
  const socials = [
    member.email && { href: `mailto:${member.email}`, Icon: Mail, label: member.email, external: false },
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
    member.website && { href: member.website, Icon: Globe, label: "Site web", external: true },
  ].filter(Boolean) as { href: string; Icon: any; label: string; external: boolean }[];

  const expertise = (content as { expertise?: string | null }).expertise
    ?.split(",")
    .map((e) => e.trim())
    .filter(Boolean) ?? [];

  return (
    <main className="min-h-screen bg-background pb-24">

      {/* ══════════════════════════════════════════════════════════════
          1. PORTRAIT PLEINE LARGEUR, NOM ET FONCTION
      ══════════════════════════════════════════════════════════════ */}
      <header className="relative w-full h-[94vh] min-h-[680px] lg:h-screen overflow-hidden bg-muted">
        {image ? (
          <Image
            src={image}
            alt={member.name}
            fill
            sizes="100vw"
            priority
            className="object-cover object-top"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted">
            <Users size={160} strokeWidth={0.5} className="text-muted-foreground/15" />
          </div>
        )}

        {/* Ombre de lecture cantonnée au bas : le portrait reste net sur sa plus grande partie */}
        <div className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-background via-background/80 to-transparent" />

        {/* Retour à l'annuaire */}
        <div className="absolute top-28 inset-x-0 z-20">
          <div className="max-w-7xl mx-auto px-6">
            <Link
              href="/team"
              className="group inline-flex items-center gap-2 px-4 py-2 rounded-full bg-background/70 backdrop-blur-md border border-border/50 text-[10px] font-black uppercase tracking-[0.25em] text-foreground hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
              {t('detail.backToTeam')}
            </Link>
          </div>
        </div>

        {/* Identité */}
        <div className="absolute inset-x-0 bottom-0 z-10 pb-8 lg:pb-10">
          <div className="max-w-7xl mx-auto px-6">
            <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">
              {t('header.badge')}
            </span>
            <h1 className="mt-3 text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-foreground leading-[1.03] tracking-tight">
              {member.name}
            </h1>
            {content.role && (
              <p className="mt-3 max-w-2xl text-base md:text-lg font-light text-muted-foreground leading-relaxed">
                {content.role}
              </p>
            )}

            {/* Canaux de contact, en ligne */}
            {socials.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                {socials.map(({ href, Icon, label, external }) => (
                  <a
                    key={label}
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border/50 bg-background/60 backdrop-blur-sm text-xs font-medium text-foreground hover:border-primary/50 hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Icon size={14} className="text-primary shrink-0" aria-hidden />
                    {label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════════
          2. PARCOURS ET TRAVAUX
      ══════════════════════════════════════════════════════════════ */}
      <div className="max-w-7xl mx-auto px-6 pt-16 lg:pt-24 space-y-16 lg:space-y-20">

        {/* Domaines d'expertise */}
        {expertise.length > 0 && (
          <ScrollReveal>
            <section>
              <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary mb-5">
                {t('detail.expertiseTitle')}
              </h2>
              <div className="flex flex-wrap gap-2">
                {expertise.map((exp, i) => (
                  <Badge
                    key={i}
                    variant="outline"
                    className="border-border/60 px-4 py-1.5 text-[11px] font-medium text-muted-foreground"
                  >
                    {exp}
                  </Badge>
                ))}
              </div>
            </section>
          </ScrollReveal>
        )}

        {/* Biographie */}
        <ScrollReveal delay={0.1}>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
            <h2 className="lg:col-span-3 text-[11px] font-black uppercase tracking-[0.3em] text-primary lg:pt-2">
              {t('detail.biographyTitle')}
            </h2>
            <div className="lg:col-span-9 text-base lg:text-lg font-light leading-relaxed text-foreground/90">
              {content.bio ? (
                <ArticleMarkdown content={content.bio} />
              ) : (
                <p className="italic text-muted-foreground/50">—</p>
              )}
            </div>
          </section>
        </ScrollReveal>

        {/* Formation et axes de recherche */}
        {((content as { education?: string | null }).education ||
          (content as { researchAxes?: string | null }).researchAxes) && (
          <div className="space-y-16 lg:space-y-20">
            {(content as { education?: string | null }).education && (
              <ScrollReveal delay={0.15}>
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
                  <h2 className="lg:col-span-3 flex items-center gap-3 lg:pt-2">
                    <span className="w-9 h-9 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <GraduationCap size={18} />
                    </span>
                    <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">
                      Formation académique
                    </span>
                  </h2>
                  <div className="lg:col-span-9 text-base lg:text-lg font-light leading-relaxed text-foreground/90">
                    <ArticleMarkdown content={(content as { education?: string }).education as string} />
                  </div>
                </section>
              </ScrollReveal>
            )}

            {(content as { researchAxes?: string | null }).researchAxes && (
              <ScrollReveal delay={0.2}>
                <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
                  <h2 className="lg:col-span-3 flex items-center gap-3 lg:pt-2">
                    <span className="w-9 h-9 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <Microscope size={18} />
                    </span>
                    <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">
                      Axes de recherche
                    </span>
                  </h2>
                  <div className="lg:col-span-9 text-base lg:text-lg font-light leading-relaxed text-foreground/90">
                    <ArticleMarkdown content={(content as { researchAxes?: string }).researchAxes as string} />
                  </div>
                </section>
              </ScrollReveal>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
