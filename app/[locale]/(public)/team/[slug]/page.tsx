// app/[locale]/team/[slug]/page.tsx
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import SafeImage from "@/components/ui/SafeImage";
import { Link } from "@/navigation";
import { 
  Mail, 
  Linkedin, 
  ChevronLeft, 
  Users,
  ArrowRight,
  GraduationCap,
  Microscope,
  Facebook,
  Twitter,
  Youtube,
  MessageCircle,
  Globe,
  Music,
  type LucideIcon,
} from "lucide-react";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import WaveDivider from "@/components/shared/WaveDivider";
import { Badge } from "@/components/ui/badge";
import { stripMarkdown } from "@/lib/markdown-text";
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
  ].filter(Boolean) as { href: string; Icon: LucideIcon; label: string; external: boolean }[];

  const expertise = (content as { expertise?: string | null }).expertise
    ?.split(",")
    .map((e) => e.trim())
    .filter(Boolean) ?? [];

  const education = (content as { education?: string | null }).education;
  const researchAxes = (content as { researchAxes?: string | null }).researchAxes;

  return (
    <main className="min-h-screen bg-background pb-24">
      {/* ══════════════════════════════════════════════════════════════
          1. BANDEAU : IDENTITÉ À GAUCHE, PORTRAIT CADRÉ À DROITE
          Fond vert uni : le texte reste lisible quelle que soit la photo.
      ══════════════════════════════════════════════════════════════ */}
      <header className="relative isolate overflow-hidden bg-gradient-to-br from-[#08150E] via-[#0E3B22] to-[#14532D] pb-28 pt-32 text-white lg:pb-36 lg:pt-40">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px]"
        />
        <div aria-hidden className="absolute -right-24 top-10 -z-10 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12 lg:gap-16">
          <div className="order-2 lg:order-1 lg:col-span-7">
            <Link
              href="/team"
              className="group inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[10px] font-black uppercase tracking-[0.25em] text-white backdrop-blur-md transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronLeft size={14} className="transition-transform group-hover:-translate-x-1" />
              {t("detail.backToTeam")}
            </Link>

            <span className="mt-10 block text-[11px] font-black uppercase tracking-[0.3em] text-emerald-300">
              {t("header.badge")}
            </span>
            <h1 className="mt-4 text-balance font-serif text-4xl font-bold leading-[1.05] tracking-tight md:text-5xl lg:text-6xl">
              {member.name}
            </h1>
            {content.role && (
              <p className="mt-5 max-w-2xl text-base font-light leading-relaxed text-white/80 md:text-lg">{stripMarkdown(content.role).slice(0, 220)}</p>
            )}

            {socials.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2.5">
                {socials.map(({ href, Icon, label, external }) => (
                  <a
                    key={label}
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-md transition-colors hover:border-emerald-300/60 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <Icon size={14} className="shrink-0 text-emerald-300" aria-hidden />
                    {label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Portrait : cadre à taille mesurée, pour que la photo reste nette */}
          <div className="order-1 mx-auto w-full max-w-[300px] lg:order-2 lg:col-span-5 lg:max-w-[400px] lg:justify-self-center">
            <div className="relative">
              <div aria-hidden className="absolute -inset-3 rotate-3 rounded-[2rem] border border-emerald-300/30" />
              <div aria-hidden className="absolute -inset-3 -rotate-2 rounded-[2rem] bg-white/5" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-[#0b2417] shadow-2xl shadow-black/50 ring-1 ring-white/20">
                {image ? (
                  <SafeImage
                    src={image}
                    alt={member.name}
                    fill
                    sizes="(min-width: 1024px) 400px, 300px"
                    priority
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Users size={120} strokeWidth={0.6} className="text-white/20" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <WaveDivider position="bottom" className="z-10 text-background" />
      </header>

      {/* ══════════════════════════════════════════════════════════════
          2. PARCOURS ET TRAVAUX : colonne latérale + récit
      ══════════════════════════════════════════════════════════════ */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 pt-4 lg:grid-cols-12 lg:gap-16 lg:pt-10">
        <aside className="space-y-8 lg:col-span-4">
          <div className="space-y-8 lg:sticky lg:top-28">
            {socials.length > 0 && (
              <ScrollReveal>
                <section className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
                  <h2 className="mb-4 text-[11px] font-black uppercase tracking-[0.3em] text-primary">
                    {t("detail.contactTitle")}
                  </h2>
                  <ul className="space-y-1">
                    {socials.map(({ href, Icon, label, external }) => (
                      <li key={label}>
                        <a
                          href={href}
                          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="group flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm text-foreground/85 transition-colors hover:bg-primary/5 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <Icon size={16} aria-hidden />
                          </span>
                          <span className="min-w-0 flex-1 truncate">{label}</span>
                          <ArrowRight size={14} className="shrink-0 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" aria-hidden />
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              </ScrollReveal>
            )}

            {expertise.length > 0 && (
              <ScrollReveal delay={0.08}>
                <section className="rounded-3xl border border-border/60 bg-card p-6 shadow-sm">
                  <h2 className="mb-4 text-[11px] font-black uppercase tracking-[0.3em] text-primary">
                    {t("detail.expertiseTitle")}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {expertise.map((exp, i) => (
                      <Badge key={i} variant="outline" className="border-border/60 px-3.5 py-1.5 text-[11px] font-medium text-foreground/80">
                        {exp}
                      </Badge>
                    ))}
                  </div>
                </section>
              </ScrollReveal>
            )}
          </div>
        </aside>

        <div className="space-y-14 lg:col-span-8 lg:space-y-16">
          <ScrollReveal>
            <section>
              <h2 className="mb-6 flex items-center gap-4 text-[11px] font-black uppercase tracking-[0.3em] text-primary">
                {t("detail.biographyTitle")}
                <span aria-hidden className="h-px flex-1 bg-border" />
              </h2>
              <div className="text-base font-light leading-relaxed text-foreground/90 lg:text-lg">
                {content.bio ? <ArticleMarkdown content={content.bio} /> : <p className="italic text-muted-foreground/50">—</p>}
              </div>
            </section>
          </ScrollReveal>

          {education && (
            <ScrollReveal delay={0.05}>
              <section>
                <h2 className="mb-6 flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.3em] text-primary">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <GraduationCap size={18} />
                  </span>
                  {t("detail.education")}
                  <span aria-hidden className="h-px flex-1 bg-border" />
                </h2>
                <div className="text-base font-light leading-relaxed text-foreground/90 lg:text-lg">
                  <ArticleMarkdown content={education} />
                </div>
              </section>
            </ScrollReveal>
          )}

          {researchAxes && (
            <ScrollReveal delay={0.05}>
              <section>
                <h2 className="mb-6 flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.3em] text-primary">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Microscope size={18} />
                  </span>
                  {t("detail.researchAxes")}
                  <span aria-hidden className="h-px flex-1 bg-border" />
                </h2>
                <div className="text-base font-light leading-relaxed text-foreground/90 lg:text-lg">
                  <ArticleMarkdown content={researchAxes} />
                </div>
              </section>
            </ScrollReveal>
          )}

          <div className="pt-4">
            <Link
              href="/team"
              className="group inline-flex items-center gap-3 rounded-full border border-border bg-card px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-foreground transition hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Users size={16} aria-hidden />
              {t("detail.moreTeam")}
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
