import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import ArticleMarkdown from "@/app/[locale]/(public)/publications/[slug]/ArticleMarkdown";
import Face from "@/components/team/Face";
import { SOCIALS, type Social } from "@/components/team/socials";
import css from "@/components/team/team.module.css";
import { Link } from "@/navigation";

export interface Profile {
  name: string;
  image: string | null;
  role: string;
  socials: Social[];
  expertise: string[];
  bio?: string | null;
  education?: string | null;
  researchAxes?: string | null;
}

export interface OtherMember {
  slug: string;
  name: string;
  image: string | null;
}

const FOCUS = "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-[#86EFAC]";
const LINK = `underline decoration-current/35 decoration-1 underline-offset-[6px] transition-colors hover:decoration-current ${FOCUS}`;

/** Page d'une personne : son visage reste à côté du texte, avec de quoi lui écrire. */
export default async function MemberProfile({ locale, member, others }: { locale: string; member: Profile; others: OtherMember[] }) {
  const t = await getTranslations({ locale, namespace: "TeamPage" });
  const [first] = member.socials;
  // E-mail ou WhatsApp : le moyen le plus direct ; sinon le formulaire du centre.
  const direct = first?.kind === "email" || first?.kind === "whatsapp" ? first : null;
  const address = direct?.kind === "email" ? direct.href.replace("mailto:", "") : null;

  const bar = `group flex w-full items-center justify-between gap-6 bg-[#166534] px-6 py-5 text-white transition-colors hover:bg-[#052E16] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white dark:hover:bg-[#14532D]`;
  const barInner = (
    <>
      <span className="min-w-0">
        <span className="block font-serif text-2xl font-semibold leading-tight">
          {direct?.kind === "whatsapp" ? t("detail.writeWhatsapp") : t("detail.write")}
        </span>
        <span className="mt-1 block break-all text-base text-white/90">{address ?? (direct ? t("detail.opensWhatsapp") : t("detail.viaCentre"))}</span>
      </span>
      <ArrowUpRight size={26} strokeWidth={1.5} aria-hidden className="shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
    </>
  );

  const sections = [
    { title: t("detail.about"), body: member.bio },
    { title: t("detail.career"), body: member.education },
    { title: t("detail.research"), body: member.researchAxes },
  ].filter((s) => s.body);

  return (
    <>
      <article className="lg:grid lg:grid-cols-[clamp(360px,34vw,520px)_minmax(0,1fr)]">
        <div>
          <div className="lg:sticky lg:top-20">
            <div className="relative aspect-[4/5] max-h-[75svh] w-full overflow-hidden bg-[#052E16] lg:aspect-auto lg:h-[calc(100svh-14.5rem)] lg:max-h-[650px] lg:min-h-[320px]">
              <Face name={member.name} image={member.image} alt={member.name} eager sizes="(max-width: 1023px) 100vw, 34vw" />
            </div>
            {direct ? (
              <a href={direct.href} className={bar} {...(direct.kind === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {barInner}
              </a>
            ) : (
              <Link href="/contact" className={bar}>
                {barInner}
              </Link>
            )}
          </div>
        </div>

        <div className="px-6 pb-20 pt-8 lg:px-16 lg:pb-32 lg:pt-12 xl:px-24">
          <Link href="/team" className={`${LINK} inline-flex items-center gap-2 text-base font-semibold text-foreground`}>
            <ArrowLeft size={17} aria-hidden />
            {t("detail.back")}
          </Link>
          <h1 className="mt-8 text-balance break-words font-serif text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.03em] text-foreground lg:mt-14 lg:text-[clamp(3.25rem,5.6vw,6rem)]">
            {member.name}
          </h1>
          {member.role && <p className="mt-5 max-w-[34ch] font-serif text-xl leading-snug text-primary dark:text-[#86EFAC] lg:text-2xl">{member.role}</p>}

          {member.socials.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-1">
              {member.socials.map(({ kind, href }) => {
                const { Icon, label } = SOCIALS[kind];
                return (
                  <li key={kind}>
                    <a
                      href={href}
                      {...(kind !== "email" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className={`${LINK} inline-flex min-h-11 items-center gap-2 text-base text-foreground`}
                    >
                      <Icon size={17} strokeWidth={1.7} aria-hidden />
                      {label ?? t(`links.${kind}`)}
                    </a>
                  </li>
                );
              })}
            </ul>
          )}

          {member.expertise.length > 0 && (
            <section className="mt-16 lg:mt-24">
              <h2 className="text-lg font-semibold text-foreground">{t("detail.fields")}</h2>
              <ul className="mt-4 border-t border-foreground/45 sm:columns-2 sm:gap-10">
                {member.expertise.map((e) => (
                  <li key={e} className="break-inside-avoid border-b border-border py-3 font-serif text-lg leading-snug text-foreground dark:border-white/15 lg:text-xl">
                    {e}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {sections.map((s) => (
            <section key={s.title} className={`${css.text} mt-16 max-w-[68ch] lg:mt-24`}>
              <h2 className="mb-6 font-serif text-3xl font-semibold tracking-[-0.02em] text-foreground lg:text-5xl">{s.title}</h2>
              <ArticleMarkdown content={s.body as string} />
            </section>
          ))}
          {sections.length === 0 && <p className="mt-16 max-w-[44ch] text-lg leading-relaxed text-muted-foreground">{t("detail.noText")}</p>}
        </div>
      </article>

      {others.length > 0 && (
        <nav aria-labelledby="autres" className="border-t border-border px-6 py-14 dark:border-white/15 lg:px-12 lg:py-20">
          <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
            <h2 id="autres" className="font-serif text-3xl font-semibold tracking-[-0.02em] text-foreground lg:text-4xl">
              {t("detail.others")}
            </h2>
            <Link href="/team" className={`${LINK} text-base font-semibold text-foreground`}>
              {t("detail.all")}
            </Link>
          </div>
          <ul className="-mx-6 mt-8 flex snap-x gap-4 overflow-x-auto px-6 pb-2 [scrollbar-width:thin] lg:mx-0 lg:gap-6 lg:px-0">
            {others.map((o) => (
              <li key={o.slug} className="w-40 shrink-0 snap-start scroll-ml-6 lg:w-52 lg:scroll-ml-0">
                <Link href={`/team/${o.slug}`} className="group block focus:outline-none">
                  <span className="relative block aspect-[4/5] overflow-hidden bg-[#052E16] group-focus-visible:ring-4 group-focus-visible:ring-inset group-focus-visible:ring-primary">
                    <span className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 motion-reduce:transition-none">
                      <Face name={o.name} image={o.image} sizes="208px" />
                    </span>
                  </span>
                  <span className="mt-3 block font-serif text-lg font-semibold leading-tight text-foreground decoration-1 underline-offset-4 group-hover:underline group-focus-visible:underline">
                    {o.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
