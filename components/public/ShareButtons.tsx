"use client";

import { useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

interface ShareButtonsProps {
  /** URL canonique absolue de la publication. */
  url: string;
  title: string;
  description?: string;
}

const rien = () => () => {};

/**
 * Liens de partage.
 *
 * Ils ne transmettent jamais l'image : sur toutes les plateformes visées, c'est
 * le robot du réseau qui lit les balises Open Graph de l'URL partagée et compose
 * lui-même l'aperçu. Le rôle de ces liens est donc uniquement de transmettre
 * l'URL canonique exacte.
 */
export default function ShareButtons({ url, title, description = "" }: ShareButtonsProps) {
  const t = useTranslations("Share");
  const [copied, setCopied] = useState(false);
  // Partage natif : présent uniquement là où le navigateur le propose.
  const native = useSyncExternalStore(rien, () => typeof navigator.share === "function", () => false);

  const u = encodeURIComponent(url);
  const ti = encodeURIComponent(title);
  const te = encodeURIComponent(`${title}\n${url}`);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* presse-papiers indisponible : le bouton reste inerte plutôt que de casser la page */
    }
  };

  const handleNative = async () => {
    try {
      await navigator.share({ title, text: description || title, url });
    } catch {
      /* partage annulé par l'utilisateur */
    }
  };

  const links = [
    { nom: "WhatsApp", href: `https://api.whatsapp.com/send?text=${te}`, label: t("whatsapp") },
    { nom: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, label: t("facebook") },
    { nom: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, label: t("linkedin") },
    { nom: "X", href: `https://twitter.com/intent/tweet?text=${ti}&url=${u}`, label: t("x") },
    { nom: "Telegram", href: `https://t.me/share/url?url=${u}&text=${ti}`, label: t("telegram") },
  ];

  return (
    <ul>
      {links.map(({ nom, href, label }) => (
        <li key={nom}>
          <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
            {nom}
          </a>
        </li>
      ))}
      <li>
        <button type="button" onClick={handleCopy}>
          <span aria-live="polite">{copied ? t("copied") : t("copy")}</span>
        </button>
      </li>
      {native && (
        <li>
          <button type="button" onClick={handleNative}>
            {t("native")}
          </button>
        </li>
      )}
    </ul>
  );
}
