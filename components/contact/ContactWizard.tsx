"use client";

import React, { useState } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Handshake,
  Loader2,
  MessageCircle,
  Microscope,
  Scale,
  type LucideIcon,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { sendContactMessage } from "@/services/contact-actions";
import WizardSteps from "@/components/shared/WizardSteps";

/**
 * Formulaire de contact en 5 étapes :
 * 0 type de demande · 1 coordonnées · 2 message · 3 vérification · 4 confirmation.
 *
 * Même circuit d'envoi qu'avant (`sendContactMessage`, sujet préfixé `[type]`).
 * Le type « clinic » renvoie vers le formulaire de la Clinique plutôt que de
 * doubler ce circuit.
 */

const TYPES: { key: string; Icon: LucideIcon }[] = [
  { key: "collaboration", Icon: Handshake },
  { key: "research", Icon: Microscope },
  { key: "clinic", Icon: Scale },
  { key: "publication", Icon: BookOpen },
  { key: "event", Icon: CalendarDays },
  { key: "other", Icon: MessageCircle },
];

const FIELD_CLASS =
  "w-full bg-foreground/[0.04] dark:bg-white/[0.04] border border-border/40 rounded-lg " +
  "placeholder:text-muted-foreground/50 text-sm font-medium text-foreground " +
  "transition-colors duration-300 hover:border-border/70 " +
  "focus:border-primary/50 focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-0 outline-none";
const LABEL_CLASS = "block text-sm font-medium text-foreground/80 mb-2";

interface Data {
  type: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}
const EMPTY: Data = { type: "", name: "", email: "", subject: "", message: "" };

export default function ContactWizard() {
  const t = useTranslations("ContactPage");
  const tabs = t.raw("wizard.tabs") as string[];

  const [step, setStep] = useState(0);
  const [data, setData] = useState<Data>(EMPTY);
  const [confirmed, setConfirmed] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k: keyof Data) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setData((d) => ({ ...d, [k]: e.target.value }));
  const typeLabel = (k: string) => (k ? t(`form.fields.requestType.options.${k}`) : "");

  function next(e?: React.FormEvent) {
    e?.preventDefault();
    setStep((s) => Math.min(s + 1, 3));
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    // Piège à robots : ce champ est invisible pour une personne.
    if (honeypot.trim()) {
      setStep(4);
      return;
    }
    setLoading(true);
    try {
      const res = await sendContactMessage({
        name: data.name.trim(),
        email: data.email.trim(),
        subject: `[${data.type}] ${data.subject.trim()}`,
        message: data.message.trim(),
      });
      if (res.success) {
        setStep(4);
        setData(EMPTY);
        setConfirmed(false);
      } else {
        toast.error(res.error || "Une erreur est survenue.");
      }
    } catch {
      toast.error("Erreur réseau. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  }

  const renderBack = (to: number) => (
    <button
      type="button"
      onClick={() => setStep(to)}
      className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeft size={14} />
      {t("wizard.back")}
    </button>
  );

  const renderNext = (disabled = false) => (
    <Button
      type="submit"
      disabled={disabled}
      className="h-12 rounded-xl bg-primary px-8 text-[11px] font-bold uppercase tracking-[0.15em] text-primary-foreground shadow-lg shadow-primary/20"
    >
      {t("wizard.continue")}
      <ArrowRight size={14} className="ml-2" />
    </Button>
  );

  const isClinic = data.type === "clinic";
  const reviewRows: [string, string][] = [
    [t("wizard.review.type"), typeLabel(data.type)],
    [t("wizard.review.name"), data.name],
    [t("wizard.review.email"), data.email],
    [t("wizard.review.subject"), data.subject],
  ];

  return (
    <div className="w-full">
      <WizardSteps labels={tabs} step={step} onSelect={setStep} locked={step === 4} ariaLabel={t("form.title")} />

      <div className="rounded-3xl border border-border/50 bg-card p-6 sm:p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.3 }}
          >
            {/* 0 — Type de demande */}
            {step === 0 && (
              <form onSubmit={next} className="space-y-6">
                <div>
                  <h3 className="text-2xl font-serif font-bold text-foreground">{t("wizard.typeTitle")}</h3>
                  <p className="mt-2 text-sm font-light text-muted-foreground">{t("wizard.typeHint")}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="radiogroup" aria-label={t("wizard.typeTitle")}>
                  {TYPES.map(({ key, Icon }) => {
                    const selected = data.type === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setData((d) => ({ ...d, type: key }))}
                        className={`flex flex-col items-start gap-3 rounded-2xl border p-4 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          selected
                            ? "border-primary bg-primary/10 shadow-sm"
                            : "border-border/50 bg-background hover:border-primary/40 hover:bg-primary/5"
                        }`}
                      >
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                            selected ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                          }`}
                        >
                          <Icon size={18} />
                        </span>
                        <span className="text-sm font-semibold text-foreground">{typeLabel(key)}</span>
                      </button>
                    );
                  })}
                </div>

                {isClinic && (
                  <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5">
                    <p className="font-serif text-lg font-bold text-foreground">{t("wizard.clinic.title")}</p>
                    <p className="mt-1 text-sm font-light leading-relaxed text-muted-foreground">{t("wizard.clinic.desc")}</p>
                    <Link
                      href="/clinique#demande"
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[11px] font-bold uppercase tracking-widest text-primary-foreground transition-opacity hover:opacity-90"
                    >
                      {t("wizard.clinic.button")}
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                )}

                <div className="flex justify-end pt-2">{renderNext(!data.type || isClinic)}</div>
              </form>
            )}

            {/* 1 — Coordonnées */}
            {step === 1 && (
              <form onSubmit={next} className="space-y-6">
                <h3 className="text-2xl font-serif font-bold text-foreground">{t("wizard.contactTitle")}</h3>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ct-name" className={LABEL_CLASS}>{t("form.fields.name.label")}</label>
                    <Input id="ct-name" required minLength={2} maxLength={120} autoComplete="name" value={data.name} onChange={set("name")} placeholder={t("form.fields.name.placeholder")} className={`h-12 ${FIELD_CLASS}`} />
                  </div>
                  <div>
                    <label htmlFor="ct-email" className={LABEL_CLASS}>{t("form.fields.email.label")}</label>
                    <Input id="ct-email" type="email" required maxLength={160} autoComplete="email" value={data.email} onChange={set("email")} placeholder={t("form.fields.email.placeholder")} className={`h-12 ${FIELD_CLASS}`} />
                  </div>
                </div>
                {/* Piège à robots */}
                <div className="hidden" aria-hidden="true">
                  <label>
                    Website
                    <input type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                  </label>
                </div>
                <div className="flex items-center justify-between pt-2">
                  {renderBack(0)}
                  {renderNext()}
                </div>
              </form>
            )}

            {/* 2 — Message */}
            {step === 2 && (
              <form onSubmit={next} className="space-y-6">
                <h3 className="text-2xl font-serif font-bold text-foreground">{t("wizard.messageTitle")}</h3>
                <div>
                  <label htmlFor="ct-subject" className={LABEL_CLASS}>{t("form.fields.subject.label")}</label>
                  <Input id="ct-subject" required maxLength={160} value={data.subject} onChange={set("subject")} placeholder={t("form.fields.subject.placeholder")} className={`h-12 ${FIELD_CLASS}`} />
                </div>
                <div>
                  <label htmlFor="ct-message" className={LABEL_CLASS}>{t("form.fields.message.label")}</label>
                  <Textarea id="ct-message" required minLength={10} maxLength={4000} rows={7} value={data.message} onChange={set("message")} placeholder={t("form.fields.message.placeholder")} className={`${FIELD_CLASS} resize-none font-light`} />
                </div>
                <div className="flex items-center justify-between pt-2">
                  {renderBack(1)}
                  {renderNext()}
                </div>
              </form>
            )}

            {/* 3 — Vérification */}
            {step === 3 && (
              <form onSubmit={send} className="space-y-6">
                <div>
                  <h3 className="text-2xl font-serif font-bold text-foreground">{t("wizard.review.title")}</h3>
                  <p className="mt-2 text-sm font-light text-muted-foreground">{t("wizard.review.subtitle")}</p>
                </div>

                <dl className="divide-y divide-border/40 rounded-2xl border border-border/50 bg-muted/20">
                  {reviewRows.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-3 gap-4 px-5 py-3.5">
                      <dt className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{k}</dt>
                      <dd className="col-span-2 break-words text-sm text-foreground">{v}</dd>
                    </div>
                  ))}
                  <div className="grid grid-cols-3 gap-4 px-5 py-3.5">
                    <dt className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{t("wizard.review.message")}</dt>
                    <dd className="col-span-2 whitespace-pre-wrap break-words text-sm text-foreground">{data.message}</dd>
                  </div>
                </dl>

                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    required
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[var(--primary)]"
                  />
                  <span className="text-sm leading-relaxed text-foreground/80">{t("wizard.review.confirm")}</span>
                </label>

                <div className="flex items-center justify-between pt-2">
                  {renderBack(2)}
                  <Button
                    type="submit"
                    disabled={loading || !confirmed}
                    className="h-12 rounded-xl bg-primary px-8 text-[11px] font-bold uppercase tracking-[0.15em] text-primary-foreground shadow-lg shadow-primary/20"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <Loader2 size={16} className="animate-spin" />
                        {t("form.submitting")}
                      </span>
                    ) : (
                      t("wizard.send")
                    )}
                  </Button>
                </div>
              </form>
            )}

            {/* 4 — Confirmation */}
            {step === 4 && (
              <div className="flex flex-col items-center space-y-6 py-10 text-center" role="status" aria-live="polite">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-primary">
                  <CheckCircle2 size={40} />
                </div>
                <h3 className="text-3xl font-serif font-bold text-foreground">{t("wizard.done.title")}</h3>
                <p className="max-w-lg font-light leading-relaxed text-muted-foreground">{t("wizard.done.description")}</p>
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="text-[11px] font-bold uppercase tracking-widest text-primary transition-opacity hover:opacity-70"
                >
                  {t("wizard.done.button")}
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
