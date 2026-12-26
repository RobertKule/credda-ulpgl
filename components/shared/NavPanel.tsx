"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { m as motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/navigation";
import SafeImage from "@/components/ui/SafeImage";
import type { NavGroup } from "./nav-groups";

interface LatestItem {
  id: string;
  title: string;
  image: string | null;
  date: string;
}

// Gardé en mémoire d'une ouverture à l'autre : une seule requête par langue.
const cache = new Map<string, LatestItem[]>();

function Latest({ onNavigate }: { onNavigate: () => void }) {
  const locale = useLocale();
  const t = useTranslations("Navigation");
  const [items, setItems] = useState<LatestItem[] | undefined>(() => cache.get(locale));

  useEffect(() => {
    if (cache.has(locale)) return;
    const ctrl = new AbortController();
    fetch(`/api/articles/latest?locale=${locale}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: LatestItem[]) => {
        cache.set(locale, data);
        setItems(data);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setItems([]);
      });
    return () => ctrl.abort();
  }, [locale]);

  if (items?.length === 0) return null;
  return (
    <div>
      <p className="text-sm text-muted-foreground">{t("latest")}</p>
      <ul className="mt-3 min-h-[17rem]">
        {items?.map((item) => (
          <li key={item.id} className="border-t border-foreground/15">
            <Link
              href={`/publications/${item.id}`}
              onClick={onNavigate}
              className="group flex gap-4 py-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="relative h-16 w-20 shrink-0 overflow-hidden bg-muted">
                <SafeImage src={item.image} alt="" fill sizes="80px" className="object-cover" />
              </span>
              <span className="line-clamp-3 font-serif text-base font-semibold leading-snug decoration-1 underline-offset-4 group-hover:underline">{item.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Panneau pleine largeur d'un onglet : le sujet, ses rubriques, puis une image ou les dernières publications. */
export default function NavPanel({ group, id, onNavigate }: { group: NavGroup; id: string; onNavigate: () => void }) {
  const t = useTranslations(`Navigation.groups.${group.id}`);

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }}
      animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      className="absolute inset-x-0 top-full max-h-[calc(100svh-5rem)] overflow-y-auto border-t border-foreground/10 bg-background text-foreground"
    >
      <div className="grid gap-10 px-12 pb-14 pt-12 lg:grid-cols-12 xl:gap-16">
        <div className="lg:col-span-4">
          <p className="font-serif text-4xl font-semibold leading-[1.05] tracking-[-0.025em] xl:text-5xl">{t("title")}</p>
          <p className="mt-4 max-w-[36ch] text-base leading-relaxed text-muted-foreground">{t("intro")}</p>
          <Link
            href={group.href}
            onClick={onNavigate}
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {t("all")}
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <ul className="lg:col-span-4">
          {group.links.map((link) => (
            <li key={link.id} className="border-t border-foreground/15 last:border-b">
              <Link href={link.href} onClick={onNavigate} className="group block py-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <span className="block text-lg font-semibold decoration-1 underline-offset-4 group-hover:underline">{t(`links.${link.id}.label`)}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">{t(`links.${link.id}.desc`)}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="lg:col-span-4">
          {group.image ? (
            <div className="relative aspect-[4/3] overflow-hidden bg-muted">
              <Image src={group.image} alt="" fill sizes="33vw" className="object-cover" />
            </div>
          ) : (
            <Latest onNavigate={onNavigate} />
          )}
        </div>
      </div>
    </motion.div>
  );
}
