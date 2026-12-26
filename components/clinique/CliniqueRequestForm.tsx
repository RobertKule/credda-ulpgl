"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { sendContactMessage } from "@/services/contact-actions";
import CaseLetter, { type CaseData } from "./CaseLetter";
import css from "./dossier.module.css";

/**
 * Demande adressée à la Clinique : 0 le problème · 1 le récit · 2 les coordonnées
 * · 3 la relecture · 4 la confirmation.
 *
 * Elle emprunte le circuit des messages de contact existant : aucune écriture
 * dans les dossiers cliniques, aucune nouvelle action serveur. La demande
 * arrive dans la boîte Messages, où l'équipe décide de la suite.
 */

// Libellés fixes en français : c'est la langue de lecture de la boîte Messages.
const PROBLEM_LABELS_FR: Record<string, string> = {
  land: "Conflit foncier",
  environment: "Atteinte à l'environnement",
  community: "Droits d'une communauté",
  advice: "Conseil juridique",
  other: "Autre",
};

const EMPTY: CaseData = { name: "", email: "", phone: "", location: "", problemType: "", description: "" };
const REVIEW = 3;
const DONE = 4;
const MAX_STORY = 4000;
const EMAIL = /^[A-Za-z0-9_'+\-.]+@([A-Za-z0-9-]+\.)+[A-Za-z]{2,}$/;

const FIELD_ID: Record<string, keyof CaseData> = {
  "cl-location": "location",
  "cl-desc": "description",
  "cl-name": "name",
  "cl-email": "email",
  "cl-phone": "phone",
};

const INPUT =
  "block w-full rounded-md border border-foreground/45 bg-[var(--paper)] px-4 text-lg text-foreground transition-[border-color,box-shadow] placeholder:text-[var(--ink-soft)] focus:border-[var(--mark)] focus:outline-none focus:ring-2 focus:ring-[var(--mark)]/40 aria-invalid:border-red-700 dark:aria-invalid:border-red-400";
const LABEL = "block font-serif text-2xl font-semibold leading-snug tracking-[-0.015em] text-foreground";
const HINT = "mt-1.5 text-base leading-relaxed text-[var(--ink-soft)]";
const BUTTON =
  "group inline-flex min-h-13 items-center justify-center gap-3 rounded-md bg-[#166534] px-7 text-base font-semibold text-white transition-colors hover:bg-[#14532D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mark)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--desk)] disabled:cursor-wait disabled:opacity-70";

type Errors = Partial<Record<keyof CaseData | "confirm", string>>;
const ORDER: (keyof CaseData)[][] = [["problemType", "location"], ["description"], ["name", "email"]];

function isValid(field: keyof CaseData, d: CaseData) {
  const v = d[field].trim();
  if (field === "description") return v.length >= 20;
  if (field === "name") return v.length >= 2;
  if (field === "email") return EMAIL.test(v);
  return v.length > 0;
}

/** Première étape encore incomplète : on ne saute jamais par-dessus une question. */
function firstOpen(d: CaseData) {
  const i = ORDER.findIndex((fields) => fields.some((f) => !isValid(f, d)));
  return i < 0 ? REVIEW : i;
}

const noop = () => () => {};

export default function CliniqueRequestForm({ locale }: { locale: string }) {
  const r = useTranslations("CliniqueRequest");
  const tabs = r.raw("wizard.tabs") as string[];
  // Tant que la page n'est pas prête, rien ne part par l'envoi natif et aucune réponse ne se perd.
  const ready = useSyncExternalStore(noop, () => true, () => false);

  const [step, setStep] = useState(0);
  const [data, setData] = useState<CaseData>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [editing, setEditing] = useState(false);
  const [active, setActive] = useState<keyof CaseData | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);

  const top = useRef<HTMLDivElement>(null);
  const shown = useRef(0);

  const set = (k: keyof CaseData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { value } = e.target;
    setData((d) => ({ ...d, [k]: value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  function show(to: number) {
    setErrors({});
    setFailure("");
    setActive(null);
    setStep(to);
  }

  /** Change de question en laissant une trace : la touche Retour du téléphone revient à la précédente. */
  function go(to: number) {
    window.history.replaceState({ ...window.history.state, cliniqueStep: step }, "");
    window.history.pushState({ cliniqueStep: to }, "");
    show(to);
  }

  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const to = e.state?.cliniqueStep;
      if (typeof to !== "number" || step === DONE || loading) return;
      setEditing(false);
      show(Math.min(to, firstOpen(data)));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [data, step, loading]);

  // Une lettre commencée n'est pas perdue par un rechargement involontaire.
  const dirty = step !== DONE && Object.values(data).some(Boolean);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Nouvelle question : la lecture reprend en haut, au clavier comme à l'écran.
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    const el = top.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const y = el.getBoundingClientRect().top;
    if (y < 90 || y > window.innerHeight * 0.5) window.scrollTo({ top: y + window.scrollY - 110, behavior: "instant" });
  }, [step]);

  const messageFor = (f: keyof CaseData) => (f === "problemType" ? r("form.selectType") : r(`form.errors.${f}`));

  function next(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === REVIEW) return void send();
    const wrong = ORDER[step].filter((f) => !isValid(f, data));
    if (wrong.length) {
      setErrors(Object.fromEntries(wrong.map((f) => [f, messageFor(f)])));
      const id = Object.keys(FIELD_ID).find((k) => FIELD_ID[k] === wrong[0]);
      e.currentTarget.querySelector<HTMLElement>(id ? `#${id}` : "input[type=radio]")?.focus();
      return;
    }
    const to = editing ? firstOpen(data) : step + 1;
    if (to === REVIEW) setEditing(false);
    go(to);
  }

  async function send() {
    if (loading) return;
    if (!confirmed) {
      setErrors({ confirm: r("form.errors.confirm") });
      document.getElementById("cl-confirm")?.focus();
      return;
    }
    // Piège à robots : ce champ est invisible pour une personne.
    if (honeypot.trim()) {
      show(DONE);
      return;
    }
    const label = PROBLEM_LABELS_FR[data.problemType] ?? data.problemType;
    const message = [
      "Demande adressée à la Clinique (formulaire public)",
      "",
      `Nom : ${data.name.trim()}`,
      `Téléphone : ${data.phone.trim() || "non renseigné"}`,
      `Lieu concerné : ${data.location.trim()}`,
      `Nature du problème : ${label}`,
      `Langue du formulaire : ${locale}`,
      "",
      "Situation décrite :",
      data.description.trim(),
    ].join("\n");

    setLoading(true);
    setFailure("");
    try {
      const res = await sendContactMessage({
        name: data.name.trim(),
        email: data.email.trim(),
        subject: `[clinic] ${label} — ${data.location.trim()}`,
        message,
      });
      if (res.success) {
        show(DONE);
        setData(EMPTY);
        setConfirmed(false);
      } else {
        // Le serveur répond en français : on garde le sens dans la langue de la page.
        setFailure(r(res.error?.startsWith("Trop de messages") ? "form.errorLimit" : "form.errorGeneric"));
      }
    } catch {
      setFailure(r("form.errorNetwork"));
    } finally {
      setLoading(false);
    }
  }

  const describe = (f: keyof Errors, hint?: string) => [hint, errors[f] && `cl-err-${f}`].filter(Boolean).join(" ") || undefined;
  const renderError = (f: keyof Errors) => (
    <p id={`cl-err-${f}`} role="alert" className="mt-2 text-base font-semibold text-red-800 empty:hidden dark:text-red-300">
      {errors[f]}
    </p>
  );
  const renderBack = (to: number) => (
    <button
      type="button"
      onClick={() => go(to)}
      className="inline-flex min-h-13 items-center gap-2.5 text-base font-semibold underline decoration-current/40 underline-offset-[6px] hover:decoration-current focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mark)]"
    >
      <ArrowLeft size={18} aria-hidden />
      {r("wizard.back")}
    </button>
  );

  if (step === DONE) {
    return (
      <div className="mt-14 grid items-center gap-10 lg:mt-20 lg:grid-cols-2 lg:gap-16">
        <div ref={top} tabIndex={-1} role="status" className="focus:outline-none">
          <h3 className="font-serif text-4xl font-semibold leading-[1.05] tracking-[-0.025em] lg:text-5xl">{r("wizard.done.title")}</h3>
          <p className="mt-5 max-w-[48ch] text-lg leading-relaxed">{r("wizard.done.description")}</p>
          <button
            type="button"
            onClick={() => show(0)}
            className="mt-6 inline-flex min-h-11 items-center text-base font-semibold underline underline-offset-[6px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mark)]"
          >
            {r("wizard.done.button")}
          </button>
        </div>
        {/* La lettre glisse dans la chemise */}
        <div aria-hidden className="relative mx-auto aspect-[4/3] w-full max-w-lg overflow-hidden">
          <div className="absolute inset-x-0 bottom-0 top-[16%] rounded-lg bg-[#14532D]" />
          <div className={`${css.slip} ${css.paper} absolute inset-x-[7%] bottom-[8%] top-[6%]`} />
          <div className="absolute inset-x-0 bottom-0 top-[34%] flex items-end rounded-lg bg-[#166534] p-7">
            <span className="font-serif text-2xl font-semibold text-white">{r("hero.cover")}</span>
          </div>
        </div>
      </div>
    );
  }

  const left = MAX_STORY - data.description.length;

  return (
    <form
      noValidate
      onSubmit={next}
      onFocus={(e) => setActive(FIELD_ID[e.target.id] ?? (e.target.getAttribute("type") === "radio" ? "problemType" : null))}
      onBlur={() => setActive(null)}
      className={`${css.form} mt-14 grid gap-x-16 gap-y-10 lg:mt-20 lg:grid-cols-2 lg:grid-rows-[auto_1fr]`}
    >
      <div className="min-w-0">
        <div ref={top} tabIndex={-1} className="focus:outline-none">
          <p className="text-base font-medium text-[var(--ink-soft)]">
            {step === REVIEW ? r("wizard.progressReview") : r("wizard.progress", { n: step + 1, total: REVIEW })}
            <span className="text-foreground"> · {tabs[step]}</span>
          </p>
          <div aria-hidden className="mt-3 h-1 bg-[var(--edge)]">
            <div className="h-full origin-left bg-[var(--mark)] transition-transform duration-500" style={{ transform: `scaleX(${(step + 1) / 4})` }} />
          </div>
        </div>

        <div key={step} className={`${css.question} mt-9 space-y-10`}>
          {step === 0 && (
            <>
              <fieldset disabled={!ready} aria-describedby={describe("problemType")} className="disabled:opacity-60">
                <legend className={LABEL}>{r("form.fields.problemType.label")}</legend>
                <div className="mt-4 border-t border-foreground/25">
                  {Object.keys(PROBLEM_LABELS_FR).map((k) => (
                    <label
                      key={k}
                      className="flex min-h-14 cursor-pointer items-center gap-4 border-b border-foreground/25 px-2 text-lg transition-colors hover:bg-[var(--paper)] has-checked:bg-[var(--paper)] has-checked:font-semibold has-focus-visible:ring-2 has-focus-visible:ring-[var(--mark)]"
                    >
                      <input
                        type="radio"
                        name="cl-type"
                        value={k}
                        checked={data.problemType === k}
                        onChange={set("problemType")}
                        className="h-5 w-5 shrink-0 accent-[#166534] focus:outline-none dark:accent-[#86EFAC] dark:[color-scheme:dark]"
                      />
                      {r(`form.fields.problemType.options.${k}`)}
                    </label>
                  ))}
                </div>
                {renderError("problemType")}
              </fieldset>
              <div>
                <label htmlFor="cl-location" className={LABEL}>{r("form.fields.location.label")}</label>
                <input
                  id="cl-location"
                  disabled={!ready}
                  required
                  maxLength={160}
                  value={data.location}
                  onChange={set("location")}
                  placeholder={r("form.fields.location.placeholder")}
                  aria-invalid={!!errors.location}
                  aria-describedby={describe("location")}
                  className={`mt-4 h-14 ${INPUT}`}
                />
                {renderError("location")}
              </div>
            </>
          )}

          {step === 1 && (
            <div>
              <label htmlFor="cl-desc" className={LABEL}>{r("form.fields.description.label")}</label>
              <p id="cl-desc-hint" className={HINT}>{r("form.fields.description.hint")}</p>
              <textarea
                id="cl-desc"
                required
                maxLength={MAX_STORY}
                rows={9}
                value={data.description}
                onChange={set("description")}
                aria-invalid={!!errors.description}
                aria-describedby={describe("description", "cl-desc-hint")}
                className={`mt-4 resize-y py-3.5 leading-relaxed ${INPUT}`}
              />
              {left < 400 && <p className={HINT} aria-live="polite">{r("form.fields.description.left", { n: left })}</p>}
              {renderError("description")}
            </div>
          )}

          {step === 2 && (
            <>
              <h3 className="font-serif text-3xl font-semibold tracking-[-0.02em]">{r("wizard.contactTitle")}</h3>
              <div>
                <label htmlFor="cl-name" className="block text-lg font-semibold">{r("form.fields.name.label")}</label>
                <input id="cl-name" required maxLength={120} autoComplete="name" value={data.name} onChange={set("name")} aria-invalid={!!errors.name} aria-describedby={describe("name")} className={`mt-2.5 h-14 ${INPUT}`} />
                {renderError("name")}
              </div>
              <div>
                <label htmlFor="cl-email" className="block text-lg font-semibold">{r("form.fields.email.label")}</label>
                <p id="cl-email-hint" className="mt-0.5 text-base text-[var(--ink-soft)]">{r("form.fields.email.hint")}</p>
                <input id="cl-email" type="email" required maxLength={160} autoComplete="email" value={data.email} onChange={set("email")} placeholder={r("form.fields.email.placeholder")} aria-invalid={!!errors.email} aria-describedby={describe("email", "cl-email-hint")} className={`mt-2.5 h-14 ${INPUT}`} />
                {renderError("email")}
              </div>
              <div>
                <label htmlFor="cl-phone" className="block text-lg font-semibold">{r("form.fields.phone.label")}</label>
                <input id="cl-phone" type="tel" maxLength={40} autoComplete="tel" value={data.phone} onChange={set("phone")} placeholder={r("form.fields.phone.placeholder")} className={`mt-2.5 h-14 ${INPUT}`} />
              </div>
            </>
          )}

          {step === REVIEW && (
            <div>
              <h3 className="font-serif text-3xl font-semibold tracking-[-0.02em] lg:text-4xl">{r("wizard.review.title")}</h3>
              <p className="mt-3 text-lg leading-relaxed text-[var(--ink-soft)]">{r("wizard.review.subtitle")}</p>
            </div>
          )}

          {step < REVIEW && (
            <div className="flex flex-row-reverse flex-wrap items-center justify-between gap-4">
              <button type="submit" disabled={!ready} className={BUTTON}>
                {editing ? r("wizard.review.back") : r("wizard.continue")}
                <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-1" />
              </button>
              {step > 0 && !editing && renderBack(step - 1)}
            </div>
          )}
        </div>

        {/* Piège à robots */}
        <div className="hidden" aria-hidden="true">
          <label>
            Website
            <input type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </label>
        </div>
      </div>

      <div className="min-w-0 lg:sticky lg:top-28 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
        <CaseLetter
          data={data}
          active={active}
          onEdit={
            step === REVIEW && !loading
              ? (to) => {
                  setEditing(true);
                  go(to);
                }
              : undefined
          }
        />
      </div>

      {step === REVIEW && (
        <div className="lg:col-start-1 lg:row-start-2">
          <label className="flex cursor-pointer items-start gap-4">
            <input
              id="cl-confirm"
              type="checkbox"
              required
              checked={confirmed}
              onChange={(e) => {
                setConfirmed(e.target.checked);
                setErrors({});
              }}
              aria-invalid={!!errors.confirm}
              aria-describedby={describe("confirm")}
              className="mt-1 h-6 w-6 shrink-0 accent-[#166534] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mark)] dark:accent-[#86EFAC] dark:[color-scheme:dark]"
            />
            <span className="text-lg leading-relaxed">{r("wizard.review.confirm")}</span>
          </label>
          {renderError("confirm")}
          <div role="alert">
            {failure && (
              <p className="mt-6 border-l-4 border-red-700 bg-red-50 px-5 py-4 text-base leading-relaxed text-red-900 dark:border-red-400 dark:bg-red-950/60 dark:text-red-100">{failure}</p>
            )}
          </div>
          <div className="mt-8 flex flex-row-reverse flex-wrap items-center justify-between gap-4">
            <button type="submit" disabled={loading} className={BUTTON}>
              <span aria-live="polite">{loading ? r("form.submitting") : r("form.submit")}</span>
              {loading ? <Loader2 size={18} aria-hidden className="animate-spin" /> : <ArrowRight size={18} aria-hidden />}
            </button>
            {!loading && renderBack(2)}
          </div>
        </div>
      )}
    </form>
  );
}
