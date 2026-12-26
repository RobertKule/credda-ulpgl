"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import LoginGuide, { type GuideMood } from "./LoginGuide";

/** Pièces communes aux pages d'accès : connexion, demande d'accès, nouveau mot de passe. */

export const FIELD =
  "block h-13 w-full rounded-md border border-foreground/35 bg-background px-4 text-base text-foreground transition-[border-color,box-shadow] placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/35 aria-invalid:border-red-700 dark:aria-invalid:border-red-400";
export const BUTTON =
  "group flex h-13 w-full items-center justify-center gap-3 rounded-md bg-primary px-6 text-base font-semibold text-white transition-colors hover:bg-[#14532D] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-wait disabled:opacity-70";
export const LABEL = "mb-2 block text-[15px] font-semibold text-foreground";

const noop = () => () => {};
/** Faux tant que la page n'est pas prête : sur une connexion lente, rien ne part de travers. */
export const useReady = () => useSyncExternalStore(noop, () => true, () => false);

/** Humeur du personnage selon le champ en cours. */
export function useGuide() {
  const [field, setField] = useState<"email" | "password" | null>(null);
  const [visible, setVisible] = useState(false);
  const [look, setLook] = useState(0);
  const mood: GuideMood = field === "password" ? (visible ? "peek" : "password") : (field ?? "idle");
  const watch = (name: "email" | "password") => ({
    onFocus: () => setField(name),
    onBlur: () => setField(null),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setLook((e.target.value.length % 40) / 28),
  });
  return { mood, look, visible, setVisible, watch };
}
export type Guide = ReturnType<typeof useGuide>;

export function AuthHeading({ title, guide, mood }: { title: string; guide: Guide; mood?: GuideMood }) {
  return (
    <div className="flex items-end justify-between gap-4 border-b-2 border-foreground">
      <h1 className="pb-5 font-serif text-4xl font-semibold leading-[1.05] tracking-[-0.025em] text-foreground lg:text-5xl">{title}</h1>
      <LoginGuide mood={mood ?? guide.mood} look={guide.look} className="h-24 w-auto shrink-0 lg:h-32" />
    </div>
  );
}

export function FormError({ id, children }: { id: string; children?: React.ReactNode }) {
  return (
    <div role="alert">
      {children && (
        <p id={id} className="border-l-4 border-red-700 bg-red-50 px-4 py-3 text-[15px] leading-relaxed text-red-900 dark:border-red-400 dark:bg-red-950/50 dark:text-red-100">
          {children}
        </p>
      )}
    </div>
  );
}

export function PasswordInput({ guide, className = "", ...rest }: { guide: Guide } & React.ComponentProps<"input">) {
  const t = useTranslations("LoginPage");
  const { visible, setVisible } = guide;
  return (
    <div className="relative">
      <input {...rest} type={visible ? "text" : "password"} className={`${FIELD} pr-14 ${className}`} />
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setVisible(!visible)}
        aria-pressed={visible}
        aria-label={t("show")}
        className="absolute inset-y-0 right-0 flex w-13 items-center justify-center rounded-md text-foreground/70 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {visible ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
      </button>
    </div>
  );
}

export function SubmitButton({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  const ready = useReady();
  return (
    <button type="submit" disabled={!ready || busy} className={BUTTON}>
      <span aria-live="polite">{children}</span>
      {busy ? (
        <Loader2 size={18} aria-hidden className="animate-spin" />
      ) : (
        <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-1" />
      )}
    </button>
  );
}
