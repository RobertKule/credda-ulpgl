"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import { ClipReveal, RiseTitle } from "@/components/home/motion";

/** Une vraie photo du centre par domaine, dans l'ordre des textes. */
const PHOTOS = [
  { src: "/images/hero/profKenedyHero2.jpeg", position: "50% 40%" },
  { src: "/images/hero/onSiteCredda.jpeg", position: "45% 50%" },
  { src: "/images/parcours/cours-makoki-2026.webp", position: "55% 50%" },
];

/**
 * Les grands domaines, en lignes géantes. Sur grand écran, la photo a sa propre
 * colonne et change avec la ligne survolée ou atteinte au clavier : elle ne couvre
 * jamais un titre. Au téléphone, chaque ligne porte sa photo.
 */
export default function AboutDomains() {
  const t = useTranslations("Footer.expertise");
  const items = (t.raw("items") as string[]).slice(0, PHOTOS.length);
  const [active, setActive] = useState(0);

  return (
    // Le fond est plein : la route verte passe dessous et ressort plus bas.
    <div className="relative mt-20 bg-[#EDF3EE] py-16 -ml-12 -mr-5 px-5 dark:bg-[#0B1A11] sm:-mr-8 sm:px-8 lg:-mx-12 lg:mt-36 lg:px-12 lg:py-28">
      <RiseTitle text={t("title")} className="text-2xl lg:text-4xl" />
      <div className="mt-8 lg:mt-14 lg:grid lg:grid-cols-12 lg:gap-x-16">
        <ul className="border-b border-foreground/25 lg:col-span-8 lg:self-start">
          {items.map((item, i) => (
            <li key={item} className="border-t border-foreground/25">
              <Link
                href="/publications"
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group block py-7 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] dark:focus-visible:ring-[#86EFAC] lg:py-9"
              >
                <span
                  className={`block text-balance font-serif text-[clamp(1.9rem,8.4vw,3rem)] font-semibold leading-[1.06] tracking-[-0.03em] transition-[transform,color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none lg:text-[clamp(2.75rem,4.9vw,6rem)] ${
                    i === active ? "lg:translate-x-4 lg:text-[#166534] lg:dark:text-[#86EFAC]" : ""
                  }`}
                >
                  {item}
                </span>
                <span aria-hidden className="relative mt-6 block aspect-[3/2] lg:hidden">
                  <ClipReveal className="absolute inset-0">
                    <Image src={PHOTOS[i].src} alt="" fill sizes="(max-width: 1023px) 92vw, 1px" className="object-cover" style={{ objectPosition: PHOTOS[i].position }} />
                  </ClipReveal>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div aria-hidden className="relative hidden min-h-[30rem] overflow-hidden lg:col-span-4 lg:block">
          {items.map((item, i) => (
            // Les photos précédentes restent dessous, la suivante se découvre de bas en haut.
            <div
              key={item}
              style={{ zIndex: i === active ? 2 : 1 }}
              className={`absolute inset-0 overflow-hidden motion-reduce:transition-none ${
                i === active ? "[clip-path:inset(0)] transition-[clip-path] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]" : "[clip-path:inset(100%_0_0_0)] transition-[clip-path] delay-700 duration-0"
              }`}
            >
              <Image
                src={PHOTOS[i].src}
                alt=""
                fill
                sizes="(min-width: 1024px) 60vw, 1px"
                className={`object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${i === active ? "scale-100" : "scale-[1.18]"}`}
                style={{ objectPosition: PHOTOS[i].position }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
