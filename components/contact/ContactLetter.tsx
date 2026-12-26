"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { ArrowRight, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/navigation";
import { sendContactMessage } from "@/services/contact-actions";
import SentLetter, { type Letter } from "./SentLetter";
import css from "./letter.module.css";

/**
 * Le formulaire de contact, sous la forme d'une lettre : destinataire, sujet
 * entouré, objet, message, signature. Une seule vue.
 *
 * Les champs ne sont pas contrôlés par React : ce qui est tapé avant la fin du
 * chargement (connexion lente) est gardé, et un échec d'envoi n'efface rien.
 * Même circuit qu'avant : `sendContactMessage`, sujet préfixé `[type]`, et une
 * demande juridique part vers le formulaire de la Clinique.
 */

const TYPES = ["collaboration", "research", "publication", "event", "clinic", "other"] as const;
type Field = "type" | "subject" | "message" | "name" | "email" | "consent";
/** Ordre de la lettre : la première erreur reçoit le curseur. */
const FIELDS: Field[] = ["type", "subject", "message", "name", "email", "consent"];
type Failure = "limited" | "failed" | "network";

const noop = () => () => {};
const LABEL = "block text-base font-semibold text-foreground";
const INPUT =
  "mt-1 block h-13 w-full rounded-none border-0 border-b border-foreground/50 bg-transparent px-0 text-lg text-foreground transition-[border-color,box-shadow] placeholder:text-base placeholder:text-foreground/65 focus:border-primary focus:shadow-[0_2px_0_0_var(--primary)] focus:outline-none aria-invalid:border-red-700 dark:focus:border-[#86EFAC] dark:focus:shadow-[0_2px_0_0_#86EFAC] dark:aria-invalid:border-red-400";

function check(d: Record<Field, string>): Field[] {
  const bad: Partial<Record<Field, boolean>> = {
    type: !d.type,
    subject: !d.subject,
    message: d.message.length < 10,
    name: d.name.length < 2,
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email),
    consent: !d.consent,
  };
  return FIELDS.filter((f) => bad[f]);
}

export default function ContactLetter({ address, email }: { address: string; email: string }) {
  const t = useTranslations("ContactPage");
  const locale = useLocale();
  const formRef = useRef<HTMLFormElement>(null);
  const ready = useSyncExternalStore(noop, () => true, () => false);
  // La date est celle du lecteur : elle n'est écrite que dans son navigateur.
  const today = useSyncExternalStore(
    noop,
    () => new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date()),
    () => ""
  );

  const [clinic, setClinic] = useState(false);
  const [errors, setErrors] = useState<Field[]>([]);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<Letter | null>(null);

  const clear = (field: Field) => setErrors((list) => (list.includes(field) ? list.filter((f) => f !== field) : list));
  const invalid = (field: Field) =>
    errors.includes(field) ? { "aria-invalid": true, "aria-describedby": `ct-${field}-error` } : {};
  const errorText = (field: Field) =>
    errors.includes(field) && (
      <p id={`ct-${field}-error`} className="mt-2 text-[15px] font-medium text-red-800 dark:text-red-300">
        {t(`errors.${field}`)}
      </p>
    );

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = new FormData(e.currentTarget);
    const read = (key: string) => String(form.get(key) ?? "").trim();
    const data = Object.fromEntries(FIELDS.map((f) => [f, read(f)])) as Record<Field, string>;
    if (data.type === "clinic") return setClinic(true);

    const wrong = check(data);
    setErrors(wrong);
    setFailure(null);
    if (wrong.length) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${wrong[0]}"]`)?.focus();
      return;
    }

    const letter: Letter = { name: data.name, email: data.email, subject: data.subject, message: data.message };
    // Piège à robots : ce champ est invisible pour une personne.
    if (read("website")) return setSent(letter);

    setSending(true);
    try {
      const res = await sendContactMessage({ ...letter, subject: `[${data.type}] ${data.subject}` });
      if (res.success) setSent(letter);
      else setFailure(/15 minutes/.test(res.error ?? "") ? "limited" : "failed");
    } catch {
      setFailure("network");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <SentLetter
        letter={sent}
        onAgain={() => {
          setSent(null);
          requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("h2")?.focus());
        }}
      />
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={send}
      noValidate
      aria-labelledby="ct-title"
      className={`${css.sheet} bg-white px-5 pb-10 pt-8 text-foreground shadow-[0_24px_60px_-24px_rgba(0,0,0,0.55)] sm:px-12 sm:pb-14 sm:pt-12 lg:px-16 lg:pb-20 lg:pt-16 dark:bg-[#10271A] [--rule:rgba(4,17,8,0.2)] dark:[--rule:rgba(241,245,241,0.22)]`}
    >
      {/* En-tête : qui écrit à qui, et quand */}
      <div className="flex items-start justify-between gap-6">
        <Image src="/logocredda.png" alt="" width={44} height={56} className="h-14 w-auto" />
        <p className="min-h-6 text-right text-base text-foreground/80">{today}</p>
      </div>
      <h2 id="ct-title" tabIndex={-1} className="mt-6 scroll-mt-28 font-serif text-2xl font-semibold tracking-[-0.015em] focus:outline-none sm:text-3xl">
        {t("form.to")}
      </h2>
      <p className="mt-1 text-base text-foreground/80">{address}</p>

      <fieldset className="mt-9" {...(errors.includes("type") && { "aria-describedby": "ct-type-error" })}>
        <legend className={LABEL}>{t("form.type")}</legend>
        <div className="-mx-3 mt-3 flex flex-wrap gap-x-1 gap-y-1">
          {TYPES.map((key) => (
            <label key={key} className={`${css.option} relative inline-flex min-h-12 cursor-pointer items-center px-4 text-lg has-focus-visible:outline-2 has-focus-visible:outline-primary dark:has-focus-visible:outline-[#86EFAC]`}>
              <input
                type="radio"
                name="type"
                value={key}
                className="peer sr-only"
                onChange={() => {
                  setClinic(key === "clinic");
                  clear("type");
                }}
              />
              <span className="underline decoration-foreground/45 decoration-dotted underline-offset-[7px] transition-colors hover:decoration-foreground peer-checked:font-semibold peer-checked:no-underline">
                {t(`form.types.${key}`)}
              </span>
              <svg aria-hidden viewBox="0 0 100 40" preserveAspectRatio="none" className={`${css.ring} pointer-events-none absolute inset-0 h-full w-full overflow-visible text-primary dark:text-[#86EFAC]`}>
                <path d="M58 3C30 0 3 7 2 20c-1 13 24 18 50 17 28-1 47-8 46-19C97 7 70 2 38 5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
            </label>
          ))}
        </div>
        {errorText("type")}
      </fieldset>

      <div aria-live="polite">
        {clinic && (
          <div className="mt-8 border-t border-foreground/25 pt-7">
            <p className="font-serif text-2xl font-semibold leading-snug">{t("form.clinic.title")}</p>
            <p className="mt-3 max-w-lg text-base leading-relaxed text-foreground/85">{t("form.clinic.desc")}</p>
            <Link
              href="/clinique#demande"
              className="mt-6 inline-flex min-h-13 items-center gap-3 rounded-md bg-primary px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#14532D] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 dark:focus-visible:ring-[#86EFAC]"
            >
              {t("form.clinic.button")}
              <ArrowRight size={18} aria-hidden className="shrink-0" />
            </Link>
          </div>
        )}
      </div>

      {/* Masqué, pas effacé : ce qui est déjà écrit revient si l'on change de sujet */}
      <div hidden={clinic}>
        <div className="mt-8">
          <label htmlFor="ct-subject" className={LABEL}>{t("form.subject")}</label>
          <input id="ct-subject" name="subject" required maxLength={160} autoComplete="off" placeholder={t("form.subjectHint")} onInput={() => clear("subject")} className={INPUT} {...invalid("subject")} />
          {errorText("subject")}
        </div>

        <p className="mt-9 font-serif text-xl">{t("form.greeting")}</p>

        <div className="mt-5">
          <label htmlFor="ct-message" className={LABEL}>{t("form.message")}</label>
          <textarea
            id="ct-message"
            name="message"
            required
            minLength={10}
            maxLength={4000}
            onInput={() => clear("message")}
            className={`${css.ruled} mt-1 block field-sizing-content max-h-[540px] min-h-[216px] w-full lg:min-h-[396px] resize-y rounded-none border-0 bg-transparent p-0 text-lg text-foreground focus:shadow-[-3px_0_0_0_var(--primary)] focus:outline-none dark:focus:shadow-[-3px_0_0_0_#86EFAC]`}
            {...invalid("message")}
          />
          {errorText("message")}
        </div>

        <div className="mt-9 grid gap-x-10 gap-y-7 sm:grid-cols-2">
          <div>
            <label htmlFor="ct-name" className={LABEL}>{t("form.name")}</label>
            <input id="ct-name" name="name" required minLength={2} maxLength={120} autoComplete="name" onInput={() => clear("name")} className={`${INPUT} font-serif text-2xl italic`} {...invalid("name")} />
            {errorText("name")}
          </div>
          <div>
            <label htmlFor="ct-email" className={LABEL}>{t("form.email")}</label>
            <input id="ct-email" name="email" type="email" inputMode="email" required maxLength={160} autoComplete="email" onInput={() => clear("email")} className={INPUT} {...invalid("email")} />
            {errorText("email")}
          </div>
        </div>

        {/* Piège à robots */}
        <div className="hidden" aria-hidden="true">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <div className="mt-8">
          <label className="flex cursor-pointer items-start gap-3 py-1.5 text-base leading-relaxed">
            <input type="checkbox" name="consent" required onChange={() => clear("consent")} className="mt-0.5 h-6 w-6 shrink-0 accent-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:focus-visible:outline-[#86EFAC]" {...invalid("consent")} />
            <span>{t("form.consent")}</span>
          </label>
          {errorText("consent")}
        </div>

        <div role="alert">
          {failure && (
            <p className="mt-6 border-l-4 border-red-700 bg-red-50 px-4 py-3 text-base leading-relaxed text-red-900 dark:border-red-400 dark:bg-red-950/50 dark:text-red-100">
              {t(`errors.${failure}`)} {t("errors.fallback")}{" "}
              <a href={`mailto:${email}`} className="font-semibold underline underline-offset-4 wrap-anywhere">{email}</a>.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={!ready || sending}
          className="group mt-7 flex h-14 w-full items-center justify-center gap-3 rounded-md bg-primary px-8 text-lg font-semibold text-white transition-colors hover:bg-[#14532D] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70 sm:w-auto dark:focus-visible:ring-[#86EFAC]"
        >
          <span aria-live="polite">{sending ? t("form.submitting") : t("form.submit")}</span>
          {sending ? (
            <Loader2 size={20} aria-hidden className="animate-spin" />
          ) : (
            <ArrowRight size={20} aria-hidden className="transition-transform group-hover:translate-x-1" />
          )}
        </button>
      </div>
    </form>
  );
}
