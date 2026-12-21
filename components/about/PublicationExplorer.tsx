"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import { Search, X } from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import { Link, useRouter } from "@/navigation";
import { useTranslations } from "next-intl";
import { getReadingTime } from "@/lib/reading-time";
import PublicationCard from "@/components/ui/PublicationCard";
import WaveDivider from "@/components/shared/WaveDivider";
import LatestPublicationsCarousel from "@/components/about/LatestPublicationsCarousel";
import { EditorialItem } from "@/types/editorial";

interface PublicationExplorerProps {
  initialArticles: EditorialItem[];
  locale: string;
}

const EASE = [0.16, 1, 0.3, 1] as const;
const FALLBACK_IMAGE = "/images/hero/bureauCredda.jpg";
const MAX_SUGGESTIONS = 6;

/**
 * Parcours éditorial des publications.
 *
 * Tout le fonds est affiché d'emblée, sans pagination, en trois registres de
 * lecture : les plus récentes, les documents mis en avant, puis l'ensemble du
 * fonds. Une recherche unique, présentée comme un champ de commande, propose
 * les documents correspondants au fil de la frappe : titre, résumé, catégorie.
 */
export default function PublicationExplorer({
  initialArticles,
  locale
}: PublicationExplorerProps) {
  const t = useTranslations("PublicationsPage");
  const tRead = useTranslations("ResearchDetailPage");
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const [atEnd, setAtEnd] = useState(false);

  const search = query.trim().toLowerCase();

  const matches = useMemo(() => {
    if (!search) return [];
    return initialArticles.filter((a) =>
      [a.title, a.excerpt, a.category]
        .filter(Boolean)
        .some((field) => (field as string).toLowerCase().includes(search))
    );
  }, [initialArticles, search]);

  const suggestions = matches.slice(0, MAX_SUGGESTIONS);

  // Fermeture au clic en dehors du champ et de son panneau.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  // La barre collée s'efface quand la fin de la liste, donc le pied de page,
  // arrive à l'écran, et revient dès qu'on remonte.
  useEffect(() => {
    const end = endRef.current;
    if (!end) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setAtEnd(entry.isIntersecting);
        if (entry.isIntersecting) setOpen(false);
      },
      { rootMargin: "0px 0px -15% 0px" }
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => (i - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = suggestions[activeIndex];
      if (target) {
        setOpen(false);
        router.push(`/publications/${target.id}`);
      }
    }
  };

  // Hors recherche, la lecture suit trois registres, sans doublon.
  const latest = initialArticles.slice(0, 3);
  const rest = initialArticles.slice(3);
  const featured = rest.filter((a) => a.featured).slice(0, 4);
  const others = rest.filter((a) => !featured.includes(a));
  const list = initialArticles;

  const formatDate = (date: Date) =>
    new Date(date).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });

  return (
    <div id="bibliotheque" className="scroll-mt-24">
      {/* ── Recherche : à cheval sur le bas de la bannière, puis collée sous l'en-tête.
          Elle reste active tant que la liste est à l'écran et s'efface avec elle
          à l'arrivée du pied de page. Le conteneur laisse passer les clics. ── */}
      <div className="pointer-events-none sticky top-[84px] z-30 container mx-auto -mt-8 px-6 lg:px-12">
        <div
          ref={containerRef}
          inert={atEnd}
          className={`relative max-w-2xl transition-all duration-300 ${
            atEnd ? "pointer-events-none -translate-y-2 opacity-0" : "pointer-events-auto"
          }`}
        >
          <label htmlFor="publications-search" className="sr-only">
            {t("explorer.searchLabel")}
          </label>

          <div className="group flex items-center gap-3 h-14 px-5 rounded-full bg-card border border-border/50 shadow-xl shadow-black/10 focus-within:border-primary/50 focus-within:shadow-primary/10 transition-all">
            <Search
              size={18}
              className="shrink-0 text-muted-foreground/60 group-focus-within:text-primary transition-colors"
              aria-hidden
            />
            <input
              id="publications-search"
              type="text"
              role="combobox"
              aria-expanded={open && search.length > 0}
              aria-controls="publications-search-results"
              aria-autocomplete="list"
              autoComplete="off"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); setOpen(true); }}
              onFocus={() => setOpen(true)}
              onKeyDown={handleKeyDown}
              placeholder={t("explorer.searchPlaceholder")}
              className="w-full bg-transparent border-0 outline-none text-sm md:text-base font-light text-foreground placeholder:text-muted-foreground/50"
            />
            {query && (
              <button
                type="button"
                onClick={() => { setQuery(""); setOpen(false); }}
                aria-label={t("explorer.clear")}
                className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground/60 hover:text-primary hover:bg-muted/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Panneau de suggestions */}
          <AnimatePresence>
            {open && search.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: EASE }}
                className="absolute left-0 right-0 top-[calc(100%+0.6rem)] z-40 rounded-2xl border border-border/50 bg-card/95 backdrop-blur-xl shadow-2xl shadow-black/15 overflow-hidden"
              >
                <p className="px-5 pt-4 pb-3 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">
                  {t("explorer.count", { count: matches.length })}
                </p>

                {suggestions.length > 0 ? (
                  <ul id="publications-search-results" role="listbox" className="pb-2">
                    {suggestions.map((doc, index) => (
                      <li key={doc.id} role="option" aria-selected={index === activeIndex}>
                        <Link
                          href={`/publications/${doc.id}`}
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => setOpen(false)}
                          className={`flex items-center gap-4 px-5 py-3 transition-colors ${
                            index === activeIndex ? "bg-primary/10" : "hover:bg-muted/40"
                          }`}
                        >
                          <span className="relative shrink-0 w-11 h-11 rounded-lg overflow-hidden bg-muted/50">
                            <SafeImage
                              src={doc.coverImage}
                              fallbackSrc={FALLBACK_IMAGE}
                              alt=""
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium text-foreground truncate">
                              {doc.title}
                            </span>
                            <span className="block text-[11px] text-muted-foreground/70 truncate">
                              {doc.category ? `${doc.category} · ` : ""}{formatDate(doc.createdAt)}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-5 pb-5 text-sm text-muted-foreground font-light">
                    {t("empty.title")}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="container mx-auto px-6 lg:px-12 py-32 text-center">
          <p className="text-lg font-serif text-muted-foreground">{t("empty.title")}</p>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key="browse"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {/* ── Les plus récentes ── */}
            <section className="pt-10 lg:pt-14 pb-16 lg:pb-20 overflow-hidden">
              <LatestPublicationsCarousel items={latest} locale={locale} />
            </section>

            {/* ── À la une, sur fond sombre ── */}
            {featured.length > 0 && (
              <section className="relative bg-[#08150E] text-white">
                <WaveDivider position="top" />
                <WaveDivider position="bottom" />
                <div className="container mx-auto px-6 lg:px-12 py-32 lg:py-44">
                  <p className="text-[11px] font-black uppercase tracking-[0.3em] text-primary mb-12">
                    {t("explorer.featured")}
                  </p>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
                    {featured.map((doc, index) => (
                      <article
                        key={doc.id}
                        className={`group flex flex-col ${index % 2 === 1 ? "lg:mt-20" : ""}`}
                      >
                        <Link
                          href={`/publications/${doc.id}`}
                          className="flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-[#08150E] rounded-sm"
                        >
                          <div
                            className={`relative overflow-hidden rounded-md bg-white/5 ${
                              index % 2 === 1 ? "aspect-[16/10]" : "aspect-[4/3]"
                            }`}
                          >
                            <SafeImage
                              src={doc.coverImage}
                              fallbackSrc={FALLBACK_IMAGE}
                              alt=""
                              fill
                              sizes="(max-width: 1024px) 100vw, 50vw"
                              className="object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                            />
                          </div>
                          <h3 className="mt-6 text-2xl lg:text-3xl font-serif font-bold leading-tight underline decoration-transparent underline-offset-[6px] group-hover:decoration-primary transition-colors">
                            {doc.title}
                          </h3>
                          {doc.excerpt && (
                            <p className="mt-3 text-sm text-white/55 font-light leading-relaxed line-clamp-3 max-w-xl">
                              {doc.excerpt}
                            </p>
                          )}
                          <span className="mt-4 text-[11px] font-medium uppercase tracking-[0.12em] text-white/40">
                            {doc.category ? `${doc.category} · ` : ""}{formatDate(doc.createdAt)}
                            {doc.content ? ` · ${tRead("readingTime", { time: getReadingTime(doc.content) })}` : ""}
                          </span>
                        </Link>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* ── Le fonds complet ── */}
            {others.length > 0 && (
              <section className="relative bg-gradient-to-b from-primary/[0.06] via-muted/40 to-primary/[0.04] shadow-[inset_0_28px_36px_-28px_rgba(0,0,0,0.12)]">
                <WaveDivider position="top" />
                <div className="container mx-auto px-6 lg:px-12 pt-32 lg:pt-44 pb-20 lg:pb-28">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
                    <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground tracking-tight">
                      {t("explorer.allTitle")}
                    </h2>
                    <span className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">
                      {t("explorer.count", { count: list.length })}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {others.map((doc) => (
                      <PublicationCard key={doc.id} doc={doc} locale={locale} delay={0} />
                    ))}
                  </div>
                </div>
              </section>
            )}
          </motion.div>
        </AnimatePresence>
      )}
      {/* Repère de fin de liste */}
      <div ref={endRef} aria-hidden className="h-px" />
    </div>
  );
}
