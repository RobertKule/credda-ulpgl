"use client";

import React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";

/**
 * Transforme un nom de fichier en libellé lisible, pour le texte alternatif.
 * L'ancien `alt={`Partner ${i}`}` faisait énumérer « Partner 0, Partner 1… »
 * aux lecteurs d'écran, alors que les noms sont dans les fichiers.
 */
function labelFromFile(file: string): string {
    const base = file.replace(/\.[a-z0-9]+$/i, "");
    return base
        .replace(/[-_]+/g, " ")
        .replace(/\blogo\b/gi, "")
        .trim()
        .split(/\s+/)
        .map((w) => (w.length > 3 ? w.charAt(0).toUpperCase() + w.slice(1) : w.toUpperCase()))
        .join(" ");
}

export default function PartnerSection({ partners = [] }: { partners?: string[] }) {
    const t = useTranslations("HomePage.partners");
    // L'ULPGL était ajoutée en tête alors que `ulpgl.webp` figure déjà dans le
    // dossier des partenaires : le logo apparaissait deux fois dans le bandeau.
    const seen = new Set<string>();
    const allPartners = partners.filter((f) => {
        const key = f.toLowerCase().replace(/\.[a-z0-9]+$/i, "");
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });

    if (allPartners.length === 0) return null;

    return (
        <section
            className="relative z-20 flex w-full flex-col gap-2 overflow-hidden bg-background py-8 pl-6 lg:flex-row lg:items-center lg:gap-12 lg:pl-12"
            aria-labelledby="partenaires"
        >
            <h2 id="partenaires" className="shrink-0 text-base font-semibold leading-snug text-foreground lg:max-w-[9rem]">{t("title")}</h2>
            <div className="min-w-0 flex-1">
                <div className="relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
                    {/* La liste est triplée, et l'animation se décale d'un tiers :
                        c'est ce qui permet une boucle sans saut. */}
                    <div className="flex animate-infinite-scroll gap-10 lg:gap-16 items-center whitespace-nowrap py-4">
                        {[...allPartners, ...allPartners, ...allPartners].map((logo, i) => {
                            const name = labelFromFile(logo);
                            return (
                                <div
                                    key={`${logo}-${i}`}
                                    className="shrink-0 flex items-center justify-center h-16 lg:h-20 grayscale opacity-80 hover:opacity-100 hover:grayscale-0 transition-all duration-500"
                                >
                                    {/* Hauteur fixe et largeur libre : un logo en largeur
                                        comme Harvard ou Oxford s'affichait minuscule dans
                                        un carré de 128 px, alors qu'un logo carré le
                                        remplissait entièrement. */}
                                    <Image
                                        src={`/images/partenaires/${logo}`}
                                        alt={name}
                                        width={240}
                                        height={96}
                                        sizes="240px"
                                        className="h-full w-auto max-w-[180px] lg:max-w-[220px] object-contain"
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <style jsx global>{`
              @keyframes infinite-scroll {
                from { transform: translateX(0); }
                to { transform: translateX(-33.333%); }
              }
              .animate-infinite-scroll {
                display: flex;
                width: max-content;
                animation: infinite-scroll 45s linear infinite;
              }
              .animate-infinite-scroll:hover {
                animation-play-state: paused;
              }
              @media (prefers-reduced-motion: reduce) {
                .animate-infinite-scroll { animation: none; }
              }
            `}</style>
        </section>
    );
}
