"use client";

import { useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import Face from "@/components/team/Face";
import { SOCIALS, type Social } from "@/components/team/socials";
import { growPlace, layoutWall, type Place } from "@/components/team/wall";
import css from "@/components/team/team.module.css";

export interface TeamMemberCard {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  role: string;
  socials: Social[];
}

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const pct = (v: number) => `${(v * 100).toFixed(3)}%`;
const toStyle = (p: Place) => ({ "--x": pct(p.x), "--y": pct(p.y), "--s": p.s.toFixed(5) }) as CSSProperties;

/**
 * Les noms et les visages se répondent. Un nom survolé ou atteint au clavier
 * fait grandir son portrait dans le mur ; un portrait survolé allume son nom.
 * Sur téléphone, il n'y a pas de mur : chaque nom porte son portrait.
 */
export default function TeamDirectory({ members }: { members: TeamMemberCard[] }) {
  const t = useTranslations("TeamPage");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<{ id: string; from: "name" | "wall" } | null>(null);
  const [closing, setClosing] = useState<string | null>(null);
  // Agrandissement nécessaire pour que la photo couvre le mur (1 : taille réelle).
  const [covers, setCovers] = useState<Record<string, number>>({});
  const wall = useRef<HTMLDivElement>(null);

  const q = norm(query.trim());
  const shown = useMemo(
    () => (q ? members.filter((m) => norm(`${m.name} ${m.role}`).includes(q)) : members),
    [members, q]
  );
  const shownIds = useMemo(() => new Set(shown.map((m) => m.id)), [shown]);
  const { places, blanks } = useMemo(() => layoutWall(members.length), [members.length]);

  // Une recherche qui ne laisse qu'une personne montre tout de suite son visage.
  const open = active?.from === "name" ? active.id : !active && q && shown.length === 1 ? shown[0].id : null;
  const lit = active?.id ?? open;

  const enter = (id: string, from: "name" | "wall") => {
    if (open && open !== id) setClosing(open);
    setActive({ id, from });
  };
  const leave = () => {
    if (open) setClosing(open);
    setActive(null);
  };
  const measure = (id: string, w: number, h: number) => {
    const r = wall.current;
    if (!r?.clientWidth || !w || !h) return;
    setCovers((c) => ({ ...c, [id]: Math.max(r.clientWidth / w, r.clientHeight / h) }));
  };

  const few = members.length <= 8;
  const pointed = active?.from === "wall" ? members.findIndex((m) => m.id === active.id) : -1;

  return (
    <div id="annuaire" className="scroll-mt-20 lg:grid lg:grid-cols-[minmax(0,11fr)_minmax(0,9fr)]">
      <div className="px-6 pb-20 pt-10 lg:px-12 lg:pb-32 lg:pt-12">
        <h1 className="font-serif text-3xl font-semibold tracking-[-0.015em] text-foreground">{t("title")}</h1>
        <p className="mt-2 max-w-[46ch] text-lg leading-relaxed text-muted-foreground">{t("intro")}</p>

        <div className="mt-6 flex items-center gap-3 border-b border-foreground/45 focus-within:border-primary focus-within:shadow-[0_1px_0_0_var(--primary)] dark:focus-within:border-[#86EFAC]">
          <Search size={19} className="shrink-0 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              // La personne survolée peut quitter la liste : on repart du mur entier.
              leave();
              setQuery(e.target.value);
            }}
            aria-label={t("search.label")}
            placeholder={t("search.placeholder")}
            className="h-12 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("search.clear")}
              className="flex h-11 w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X size={18} aria-hidden />
            </button>
          )}
          <span className="shrink-0 text-sm text-muted-foreground" aria-live="polite">
            {t("search.results", { count: shown.length })}
          </span>
        </div>

        {shown.length === 0 && (
          <p className="py-16 font-serif text-2xl leading-snug text-foreground lg:text-4xl">{t("search.none", { query })}</p>
        )}

        <ul onPointerLeave={leave}>
          {shown.map((m, i) => {
            const on = lit === m.id;
            const lead = i === 0 && !q;
            return (
              <li
                key={m.id}
                onPointerEnter={(e) => e.pointerType === "mouse" && enter(m.id, "name")}
                onFocus={() => enter(m.id, "name")}
                onBlur={leave}
                className={`group relative border-b border-border dark:border-white/15 lg:block lg:py-6 ${
                  lead ? "pb-7 pt-6" : "flex items-center gap-5 py-5"
                }`}
              >
                <div
                  className={`relative shrink-0 overflow-hidden bg-[#052E16] lg:hidden ${
                    lead ? "-mx-6 mb-5 aspect-[4/5] max-h-[70svh] w-[calc(100%+3rem)]" : "aspect-[4/5] w-28"
                  }`}
                >
                  <Face name={m.name} image={m.image} sizes={lead ? "100vw" : "112px"} />
                </div>
                <div className="min-w-0">
                  <h2
                    className={`text-balance break-words font-serif font-semibold tracking-[-0.02em] ${
                      lead ? "text-[2rem] leading-[1.08]" : "text-[1.35rem] leading-[1.15]"
                    } ${few ? "lg:text-[clamp(2.25rem,3.9vw,4.25rem)] lg:leading-[1.02]" : "lg:text-[clamp(1.9rem,2.7vw,3rem)] lg:leading-[1.06]"}`}
                  >
                    <Link
                      href={`/team/${m.slug}`}
                      className={`${css.name} block after:absolute after:inset-0 focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-primary dark:focus-visible:after:ring-[#86EFAC] ${
                        on ? "lg:translate-x-4 lg:text-primary dark:lg:text-[#86EFAC]" : lit ? "lg:text-muted-foreground" : "text-foreground"
                      }`}
                    >
                      {m.name}
                    </Link>
                  </h2>
                  <div className="mt-2 lg:mt-3 lg:flex lg:items-center lg:justify-between lg:gap-8">
                    {m.role && (
                      <p className={`text-base leading-snug text-muted-foreground lg:line-clamp-2 ${lead ? "" : "line-clamp-3"}`}>{m.role}</p>
                    )}
                    {m.socials.length > 0 && (
                      <div className="relative -mr-2 ml-auto hidden shrink-0 lg:flex">
                        {m.socials.map(({ kind, href }) => {
                          const { Icon, label } = SOCIALS[kind];
                          const text = label ?? t(`links.${kind}`);
                          return (
                            <a
                              key={kind}
                              href={href}
                              title={text}
                              aria-label={`${m.name}, ${text}`}
                              {...(kind !== "email" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                              className="flex h-9 w-9 items-center justify-center text-muted-foreground transition-colors hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:text-[#86EFAC]"
                            >
                              <Icon size={18} strokeWidth={1.6} aria-hidden />
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Le mur. Ses liens doublent ceux des noms : ils sont réservés à la souris. */}
      <div className="hidden lg:block">
        <div
          ref={wall}
          aria-hidden
          onPointerLeave={leave}
          className="sticky top-20 h-[calc(100svh-7.5rem)] min-h-[420px] overflow-hidden bg-[#052E16]"
        >
          {blanks.map((p, i) => (
            <span key={i} className={`${css.tile} bg-[#166534]`} style={toStyle(p)} />
          ))}
          {members.map((m, i) => {
            const isOpen = open === m.id;
            const place = isOpen ? growPlace(places[i], covers[m.id] ?? 1) : places[i];
            return (
              <Link
                key={m.id}
                href={`/team/${m.slug}`}
                tabIndex={-1}
                onPointerEnter={(e) => e.pointerType === "mouse" && enter(m.id, "wall")}
                data-state={isOpen ? "open" : closing === m.id ? "closing" : "rest"}
                data-dim={!shownIds.has(m.id) ? 2 : lit && lit !== m.id ? 1 : 0}
                className={`${css.tile} bg-[#052E16] ${i === 0 ? css.first : ""}`}
                style={toStyle(place)}
              >
                <span className={css.face}>
                  <Face name={m.name} image={m.image} sizes="45vw" onNatural={(w, h) => measure(m.id, w, h)} />
                </span>
              </Link>
            );
          })}
          {pointed >= 0 && (
            <span
              className="pointer-events-none absolute z-30 flex -translate-y-full items-center gap-2 bg-[#052E16] px-3 py-2 text-[15px] font-medium leading-tight text-white"
              style={{
                top: pct(places[pointed].y + places[pointed].s),
                ...(places[pointed].x + places[pointed].s > 0.99 && places[pointed].x > 0
                  ? { right: 0 }
                  : { left: pct(places[pointed].x) }),
              }}
            >
              {members[pointed].name}
              <ArrowRight size={15} className="shrink-0 text-[#86EFAC]" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
