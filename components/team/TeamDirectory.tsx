"use client";

import { useMemo, useRef, useState } from "react";
import SafeImage from "@/components/ui/SafeImage";
import { m as motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Facebook,
  Globe,
  Linkedin,
  Mail,
  MessageCircle,
  Music,
  Search,
  SearchX,
  Twitter,
  Users,
  X,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";

export type SocialKind = "email" | "linkedin" | "twitter" | "facebook" | "whatsapp" | "youtube" | "tiktok" | "website";

export interface TeamMemberCard {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  role: string;
  /** Extrait de la biographie, déjà débarrassé de sa syntaxe Markdown. */
  excerpt: string;
  socials: { kind: SocialKind; href: string }[];
}

const ICONS: Record<SocialKind, { Icon: LucideIcon; label: string }> = {
  email: { Icon: Mail, label: "Email" },
  linkedin: { Icon: Linkedin, label: "LinkedIn" },
  twitter: { Icon: Twitter, label: "X" },
  facebook: { Icon: Facebook, label: "Facebook" },
  whatsapp: { Icon: MessageCircle, label: "WhatsApp" },
  youtube: { Icon: Youtube, label: "YouTube" },
  tiktok: { Icon: Music, label: "TikTok" },
  website: { Icon: Globe, label: "Site" },
};

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Pastille de contact : un lien, jamais imbriqué dans le lien de la carte. */
function Socials({ member, className = "" }: { member: TeamMemberCard; className?: string }) {
  if (member.socials.length === 0) return null;
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {member.socials.map(({ kind, href }) => {
        const { Icon, label } = ICONS[kind];
        const external = kind !== "email";
        return (
          <a
            key={kind}
            href={href}
            title={label}
            aria-label={`${member.name} — ${label}`}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="rounded-sm text-white/75 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Icon size={16} />
          </a>
        );
      })}
    </div>
  );
}

function Portrait({ member, sizes, priority = false }: { member: TeamMemberCard; sizes: string; priority?: boolean }) {
  return member.image ? (
    <SafeImage
      src={member.image}
      alt={member.name}
      fill
      sizes={sizes}
      priority={priority}
      className="object-cover object-top transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
    />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-muted/40">
      <Users size={56} strokeWidth={0.6} className="text-muted-foreground/25" />
    </div>
  );
}

/** Inclinaison douce qui suit le pointeur (souris uniquement, écrite directement dans le DOM). */
function Tilt({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const move = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-6px)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return (
    <div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`transition-transform duration-300 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

function MemberCard({ member, index }: { member: TeamMemberCard; index: number }) {
  const t = useTranslations("TeamPage");
  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.1, ease: [0.16, 1, 0.3, 1] }}
    >
      <Tilt>
        <div className="group relative aspect-[4/5] overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm transition-shadow duration-500 hover:shadow-2xl hover:shadow-primary/15">
          <Portrait member={member} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />

          {/* Voile vert : lisibilité du nom, et révélation du résumé au survol */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#08150E]/90 via-[#0E3B22]/20 to-transparent transition-opacity duration-500 group-hover:from-[#08150E]/95 group-hover:via-[#0E3B22]/70" />

          <Link
            href={`/team/${member.slug}`}
            aria-label={`${t("card.view")} — ${member.name}`}
            className="absolute inset-0 z-10 rounded-3xl focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-primary"
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-5 sm:p-6">
            <h2 className="font-serif text-xl font-bold leading-snug text-white sm:text-2xl">{member.name}</h2>
            {member.role && <p className="mt-1 text-sm leading-snug text-emerald-200/90 line-clamp-2">{member.role}</p>}

            {/* Résumé et accès au profil, révélés au survol ou au focus clavier */}
            <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-out group-hover:grid-rows-[1fr] group-focus-within:grid-rows-[1fr] [@media(hover:none)]:hidden">
              <div className="overflow-hidden">
                {member.excerpt && <p className="mt-3 text-[13px] leading-relaxed text-white/75 line-clamp-4">{member.excerpt}</p>}
                <div className="pointer-events-auto mt-4 flex items-center justify-between">
                  <Socials member={member} />
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-white">
                    {t("card.view")}
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Tilt>
    </motion.article>
  );
}

/** Premier membre : portrait large et présentation, pour donner un visage à l'ensemble. */
function Featured({ member }: { member: TeamMemberCard }) {
  const t = useTranslations("TeamPage");
  return (
    <motion.article
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="group relative grid overflow-hidden rounded-[2rem] border border-border/60 bg-card shadow-lg shadow-black/5 lg:grid-cols-12"
    >
      <div className="relative aspect-[4/5] sm:aspect-[16/11] lg:col-span-5 lg:aspect-auto lg:min-h-[480px]">
        <Portrait member={member} sizes="(max-width: 1024px) 100vw, 40vw" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08150E]/60 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-card/30" />
      </div>
      <div className="relative flex flex-col justify-center gap-5 p-7 sm:p-10 lg:col-span-7 lg:p-14">
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-primary">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" aria-hidden />
          {t("card.featured")}
        </span>
        <h2 className="font-serif text-3xl font-bold leading-tight text-foreground sm:text-4xl">{member.name}</h2>
        {member.role && <p className="text-lg font-medium text-primary">{member.role}</p>}
        {member.excerpt && <p className="max-w-xl text-base leading-relaxed text-muted-foreground line-clamp-6">{member.excerpt}</p>}
        <div className="flex flex-wrap items-center gap-5 pt-2">
          <Link
            href={`/team/${member.slug}`}
            className="group/btn inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-primary-foreground shadow-lg shadow-primary/25 transition hover:brightness-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/40"
          >
            {t("card.view")}
            <ArrowRight size={16} className="transition-transform group-hover/btn:translate-x-1" />
          </Link>
          {/* Pastilles de contact sur fond clair : même liens, teinte du texte courant */}
          {member.socials.length > 0 && (
            <div className="flex items-center gap-4 text-muted-foreground [&_a]:text-muted-foreground [&_a:hover]:text-primary">
              <Socials member={member} />
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default function TeamDirectory({ members }: { members: TeamMemberCard[] }) {
  const t = useTranslations("TeamPage");
  const [query, setQuery] = useState("");

  const q = norm(query.trim());
  const shown = useMemo(
    () => (q ? members.filter((m) => norm(`${m.name} ${m.role}`).includes(q)) : members),
    [members, q]
  );

  // Le portrait vedette n'a de sens que sans recherche, et avec assez de monde autour de lui.
  const showFeatured = !q && members.length >= 3;
  const grid = showFeatured ? shown.slice(1) : shown;

  return (
    <div id="annuaire" className="scroll-mt-24">
      {/* Barre de recherche, collée sous le menu sur grand écran */}
      <div className="z-30 lg:sticky lg:top-24">
        <div className="mx-auto flex max-w-2xl items-center gap-3 rounded-full border border-border/60 bg-card/90 px-5 py-2.5 shadow-xl shadow-black/5 backdrop-blur-xl focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10">
          <Search size={18} className="shrink-0 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t("search.label")}
            placeholder={t("search.placeholder")}
            className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("search.clear")}
              className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X size={16} />
            </button>
          )}
          <span className="hidden shrink-0 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-primary sm:inline" aria-live="polite">
            {t("search.results", { count: shown.length })}
          </span>
        </div>
      </div>

      <div className="mt-12 space-y-8 lg:mt-16 lg:space-y-10">
        {showFeatured && shown[0] && <Featured member={shown[0]} />}

        {grid.length > 0 ? (
          <AnimatePresence mode="popLayout">
            <div key={q} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {grid.map((m, i) => (
                <MemberCard key={m.id} member={m} index={i} />
              ))}
            </div>
          </AnimatePresence>
        ) : (
          !showFeatured && (
            <div className="rounded-3xl border border-dashed border-border bg-muted/20 py-24 text-center">
              <SearchX size={56} strokeWidth={1} className="mx-auto mb-6 text-muted-foreground/30" />
              <p className="font-serif text-xl font-bold text-foreground">{t("search.none", { query })}</p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
