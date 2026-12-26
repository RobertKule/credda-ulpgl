import {
  Facebook,
  Globe,
  Linkedin,
  Mail,
  MessageCircle,
  Music,
  Twitter,
  Youtube,
  type LucideIcon,
} from "lucide-react";

export type SocialKind = "email" | "linkedin" | "twitter" | "facebook" | "whatsapp" | "youtube" | "tiktok" | "website";
export interface Social {
  kind: SocialKind;
  href: string;
}

/** Libellé `null` : le mot change selon la langue (espace TeamPage, clés `links`). */
export const SOCIALS: Record<SocialKind, { Icon: LucideIcon; label: string | null }> = {
  email: { Icon: Mail, label: null },
  linkedin: { Icon: Linkedin, label: "LinkedIn" },
  twitter: { Icon: Twitter, label: "X" },
  facebook: { Icon: Facebook, label: "Facebook" },
  whatsapp: { Icon: MessageCircle, label: "WhatsApp" },
  youtube: { Icon: Youtube, label: "YouTube" },
  tiktok: { Icon: Music, label: "TikTok" },
  website: { Icon: Globe, label: null },
};

interface Channels {
  email?: string | null;
  linkedin?: string | null;
  twitter?: string | null;
  facebook?: string | null;
  whatsapp?: string | null;
  youtube?: string | null;
  tiktok?: string | null;
  website?: string | null;
}

/** Seuls les moyens de contact réellement renseignés. */
export function socialsOf(m: Channels): Social[] {
  const all: [SocialKind, string | null | undefined][] = [
    ["email", m.email && `mailto:${m.email}`],
    ["whatsapp", m.whatsapp && `https://wa.me/${m.whatsapp.replace(/[^0-9]/g, "")}`],
    ["linkedin", m.linkedin],
    ["twitter", m.twitter],
    ["facebook", m.facebook],
    ["youtube", m.youtube],
    ["tiktok", m.tiktok],
    ["website", m.website],
  ];
  return all.flatMap(([kind, href]) => (href ? [{ kind, href }] : []));
}

/** Chemin d'une photo de membre tel qu'enregistré en base, rendu utilisable. */
export function memberImage(image: string | null | undefined): string | null {
  return image ? image.replace(/\\/g, "/").replace(/^public\//, "/") : null;
}
