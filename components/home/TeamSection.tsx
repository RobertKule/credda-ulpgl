// components/home/TeamSection.tsx
"use client";

import React, { useRef } from "react";
import SafeImage from "@/components/ui/SafeImage";
import { stripMarkdown } from "@/lib/markdown-text";
import { Link } from "@/navigation";
import { useTranslations } from "next-intl";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import {
  m as motion,
  useReducedMotion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

export interface TeamMember {
  name: string;
  image?: string | null;
  slug?: string | null;
  translations?: {
    role?: string | null;
  }[];
}

/** Direction d'arrivée de chaque portrait : gauche, bas, droite, bas (plus loin). */
const ENTRY: { x: number; y: number; rotate: number }[] = [
  { x: -320, y: 40, rotate: -9 },
  { x: 0, y: 320, rotate: 5 },
  { x: 320, y: 40, rotate: 9 },
  { x: 0, y: 420, rotate: -5 },
];
/** Direction de départ : même chorégraphie, en sens inverse. */
const EXIT: { x: number; y: number; rotate: number }[] = [
  { x: -260, y: -160, rotate: -7 },
  { x: -80, y: -300, rotate: 4 },
  { x: 80, y: -300, rotate: -4 },
  { x: 260, y: -160, rotate: 7 },
];

function Portrait({ member, index, progress }: { member: TeamMember; index: number; progress: MotionValue<number> }) {
  const e = ENTRY[index % ENTRY.length];
  const x = EXIT[index % EXIT.length];

  // Arrivée : un portrait après l'autre. Départ : un après l'autre aussi.
  const inStart = 0.05 + index * 0.1;
  const inEnd = inStart + 0.17;
  const outStart = 0.72 + index * 0.05;
  const outEnd = outStart + 0.13;

  const opacity = useTransform(progress, [inStart, inStart + 0.09, outStart, outEnd], [0, 1, 1, 0]);
  const tx = useTransform(progress, [inStart, inEnd, outStart, outEnd], [e.x, 0, 0, x.x]);
  const ty = useTransform(progress, [inStart, inEnd, outStart, outEnd], [e.y, 0, 0, x.y]);
  const rotate = useTransform(progress, [inStart, inEnd, outStart, outEnd], [e.rotate, 0, 0, x.rotate]);
  const scale = useTransform(progress, [inStart, inEnd, outStart, outEnd], [0.7, 1, 1, 0.82]);
  const blur = useTransform(progress, [inStart, inEnd, outStart, outEnd], [12, 0, 0, 10]);
  const filter = useTransform(blur, (b) => `blur(${b}px)`);

  return (
    <motion.div style={{ opacity, x: tx, y: ty, rotate, scale, filter }} className="will-change-transform">
      <Link
        href={`/team/${member.slug}`}
        className="group block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        <div className="relative aspect-[4/5] max-h-[40dvh] w-full overflow-hidden rounded-lg bg-muted/50 shadow-xl shadow-black/10 lg:max-h-[44dvh]">
          <SafeImage
            src={member.image}
            fallbackSrc="/images/director3.webp"
            alt={member.name}
            fill
            sizes="(max-width: 1024px) 50vw, 25vw"
            className="object-cover object-top transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
          />
        </div>
        <p className="mt-3 text-sm font-semibold text-foreground transition-colors group-hover:text-primary md:text-base">{member.name}</p>
        <p className="mt-0.5 line-clamp-2 break-words text-[12px] tracking-wide text-muted-foreground/80 md:text-[13px]">{stripMarkdown(member.translations?.[0]?.role)}</p>
      </Link>
    </motion.div>
  );
}

function Header() {
  const t = useTranslations("HomePage");
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">{t("team.badge")}</p>
        <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
          {t("team.title_main")} <span className="font-normal italic text-primary">{t("team.title_sub")}</span>
        </h2>
        <p className="mt-3 max-w-xl text-sm font-light leading-relaxed text-muted-foreground md:text-base">{t("team.description")}</p>
      </div>
      <Link
        href="/team"
        className="group inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full border border-border/60 bg-card px-6 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary md:self-auto"
      >
        {t("team.read_more")}
        <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
}

/**
 * Équipe en motion design, pilotée par le défilement : la section reste
 * épinglée, les quatre portraits arrivent l'un après l'autre (chacun depuis un
 * côté différent), se retrouvent tous ensemble, puis repartent à la suite en
 * sens inverse. Sans animation (mouvement réduit), c'est une simple grille.
 */
export default function TeamSection({ team }: { team: TeamMember[] }) {
  const reduce = usePrefersReducedMotion();
  if (!team || team.length === 0) return null;
  const displayTeam = team.slice(0, 4);

  if (reduce) {
    return (
      <div className="w-full">
        <Header />
        <div className="mt-12 grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
          {displayTeam.map((member, idx) => (
            <Link key={member.slug ?? idx} href={`/team/${member.slug}`} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-muted/50">
                <SafeImage src={member.image} fallbackSrc="/images/director3.webp" alt={member.name} fill sizes="25vw" className="object-cover object-top" />
              </div>
              <p className="mt-3 font-medium text-foreground">{member.name}</p>
              <p className="line-clamp-2 break-words text-[13px] text-muted-foreground">{stripMarkdown(member.translations?.[0]?.role)}</p>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return <TeamScene displayTeam={displayTeam} />;
}

/** À part : le suivi du défilement exige que son élément soit toujours affiché. */
function TeamScene({ displayTeam }: { displayTeam: TeamMember[] }) {
  const tCue = useTranslations("HomePage.hero");
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // L'en-tête apparaît dès le début et s'efface avec les portraits.
  // Écrit directement dans le DOM (pas via `style`) : framer-motion peut
  // déléguer l'opacité à une animation native liée au défilement, mal calée
  // sur une zone sticky.
  const headerRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const applyProgress = (p: number) => {
    const lerp = (a: number, b: number, x: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
    // En-tête : visible tout du long, s'efface avec les portraits.
    if (headerRef.current) headerRef.current.style.opacity = String(Math.min(lerp(0, 0.06, p), 1 - lerp(0.9, 0.99, p)));
    // Bouton de descente : il apparaît quand les portraits sortent, pour qu'on
    // ne croie pas la page terminée devant cet écran qui se vide.
    if (cueRef.current) {
      const o = lerp(0.74, 0.86, p);
      cueRef.current.style.opacity = String(o);
      cueRef.current.style.visibility = o > 0.02 ? "visible" : "hidden";
    }
  };
  useMotionValueEvent(scrollYProgress, "change", applyProgress);
  const goNext = () =>
    document
      .getElementById("testimonials")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div ref={ref} data-team-scene className="relative h-[280vh]">
      <div className="sticky top-0 flex h-dvh flex-col justify-center gap-8 pb-10 pt-28 lg:gap-12">
        <div ref={headerRef} style={{ opacity: 0 }}>
          <Header />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4 lg:gap-8">
          {displayTeam.map((member, idx) => (
            <Portrait key={member.slug ?? idx} member={member} index={idx} progress={scrollYProgress} />
          ))}
        </div>

        {/* Descendre vers la suite */}
        <div ref={cueRef} style={{ opacity: 0, visibility: "hidden" }} className="pointer-events-none absolute inset-x-0 bottom-16 z-20 flex justify-center">
          <button
            type="button"
            onClick={goNext}
            aria-label={tCue("scroll")}
            className="group/cue pointer-events-auto flex flex-col items-center gap-2 text-foreground focus:outline-none"
          >
            <span className="rounded-full bg-card/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.25em] shadow-sm backdrop-blur-md">
              {tCue("scroll")}
            </span>
            <motion.span
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/40 bg-primary text-primary-foreground shadow-lg shadow-primary/30 group-focus-visible/cue:ring-4 group-focus-visible/cue:ring-primary/40"
            >
              <ChevronDown className="h-6 w-6" strokeWidth={2.25} />
            </motion.span>
          </button>
        </div>
      </div>
    </div>
  );
}
