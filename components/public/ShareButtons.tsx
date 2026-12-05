// components/public/ShareButtons.tsx
"use client";

import { useState } from "react";
import { Linkedin, Facebook, Link2, Check, Send, MessageCircle, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";

interface ShareButtonsProps {
  /** URL canonique absolue de la publication. */
  url: string;
  title: string;
  description?: string;
}

/**
 * Barre de partage.
 *
 * Elle ne transmet jamais l'image : sur toutes les plateformes visées, c'est
 * le robot du réseau qui va lire les balises Open Graph de l'URL partagée et
 * compose lui-même l'aperçu. Le rôle de ces boutons est donc uniquement de
 * transmettre l'URL canonique exacte.
 */
export default function ShareButtons({ url, title, description = "" }: ShareButtonsProps) {
  const t = useTranslations("Share");
  const [copied, setCopied] = useState(false);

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
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text: description || title, url });
      } catch {
        /* partage annulé par l'utilisateur */
      }
    }
  };

  const links = [
    { href: `https://api.whatsapp.com/send?text=${te}`, Icon: MessageCircle, label: t("whatsapp"), hover: "hover:bg-[#25D366]" },
    { href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, Icon: Facebook, label: t("facebook"), hover: "hover:bg-[#1877F2]" },
    { href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, Icon: Linkedin, label: t("linkedin"), hover: "hover:bg-[#0A66C2]" },
    { href: `https://twitter.com/intent/tweet?text=${ti}&url=${u}`, Icon: Share2, label: t("x"), hover: "hover:bg-foreground" },
    { href: `https://t.me/share/url?url=${u}&text=${ti}`, Icon: Send, label: t("telegram"), hover: "hover:bg-[#2AABEE]" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground mr-1">
        {t("label")}
      </span>

      {links.map(({ href, Icon, label, hover }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className={`p-2.5 bg-muted border border-border rounded-md text-foreground ${hover} hover:text-white transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
        >
          <Icon size={15} />
        </a>
      ))}

      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? t("copied") : t("copy")}
        title={copied ? t("copied") : t("copy")}
        className={`inline-flex items-center gap-2 px-3 py-2.5 rounded-md border text-[11px] font-bold uppercase tracking-widest transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          copied
            ? "bg-primary border-primary text-primary-foreground"
            : "bg-muted border-border text-foreground hover:bg-foreground hover:text-background"
        }`}
      >
        {copied ? <Check size={15} /> : <Link2 size={15} />}
        <span className="hidden sm:inline">{copied ? t("copied") : t("copy")}</span>
      </button>

      {/* Partage natif : présent uniquement là où le navigateur le propose. */}
      <button
        type="button"
        onClick={handleNative}
        aria-label={t("native")}
        title={t("native")}
        className="sm:hidden p-2.5 bg-primary text-primary-foreground rounded-md transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Share2 size={15} />
      </button>
    </div>
  );
}
