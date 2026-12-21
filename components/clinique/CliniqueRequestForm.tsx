"use client";

import React, { useState } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "react-hot-toast";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { sendContactMessage } from "@/services/contact-actions";
import WizardSteps from "@/components/shared/WizardSteps";

/**
 * Demande adressée à la Clinique, en 5 étapes :
 * 0 avant d'envoyer · 1 coordonnées · 2 situation · 3 vérification · 4 confirmation.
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

const FIELD_CLASS =
  "w-full bg-foreground/[0.04] dark:bg-white/[0.04] border border-border/40 rounded-lg " +
  "placeholder:text-muted-foreground/50 text-sm font-medium text-foreground " +
  "transition-colors duration-300 hover:border-border/70 " +
  "focus:border-primary/50 focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-0 outline-none";
const LABEL_CLASS = "block text-sm font-medium text-foreground/80 mb-2";

interface FormData {
  name: string;
  email: string;
  phone: string;
  location: string;
  problemType: string;
  description: string;
}

const EMPTY: FormData = { name: "", email: "", phone: "", location: "", problemType: "", description: "" };

export default function CliniqueRequestForm({ locale }: { locale: string }) {
  const r = useTranslations("CliniqueRequest");
  const tabs = r.raw("wizard.tabs") as string[];
  const notice = r.raw("notice.items") as string[];

  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(EMPTY);
  const [confirmed, setConfirmed] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setData((d) => ({ ...d, [k]: e.target.value }));

  const typeLabel = (k: string) => (k ? r(`form.fields.problemType.options.${k}`) : "");

  function next(e?: React.FormEvent) {
    e?.preventDefault();
    if (step === 2 && !data.problemType) {
      toast.error(r("form.selectType"));
      return;
    }
    setStep((s) => Math.min(s + 1, 3));
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    // Piège à robots : ce champ est invisible pour une personne.
    if (honeypot.trim()) {
      setStep(4);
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
    try {
      const res = await sendContactMessage({
        name: data.name.trim(),
        email: data.email.trim(),
        subject: `[clinic] ${label} — ${data.location.trim()}`,
        message,
      });
      if (res.success) {
        setStep(4);
        setData(EMPTY);
        setConfirmed(false);
      } else {
        toast.error(res.error || r("form.errorGeneric"));
      }
    } catch {
      toast.error(r("form.errorNetwork"));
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
      {r("wizard.back")}
    </button>
  );

  const renderNext = (label: string) => (
    <Button
      type="submit"
      className="h-12 rounded-xl bg-primary px-8 text-[11px] font-bold uppercase tracking-[0.15em] text-primary-foreground shadow-lg shadow-primary/20"
    >
      {label}
      <ArrowRight size={14} className="ml-2" />
    </Button>
  );

  const reviewRows: [string, string][] = [
    [r("wizard.review.name"), data.name],
    [r("wizard.review.email"), data.email],
    [r("wizard.review.phone"), data.phone || r("wizard.review.notProvided")],
    [r("wizard.review.location"), data.location],
    [r("wizard.review.type"), typeLabel(data.problemType)],
  ];

  return (
    <div className="w-full">
      <WizardSteps labels={tabs} step={step} onSelect={setStep} locked={step === 4} ariaLabel="Étapes de la demande" />

      <div className="rounded-3xl border border-border/50 bg-card p-6 sm:p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.3 }}
          >
            {/* 0 — Avant d'envoyer */}
            {step === 0 && (
              <form onSubmit={next} className="space-y-6">
                <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-primary">
                  <ShieldCheck size={16} />
                  {r("notice.title")}
                </p>
                <ul className="space-y-4">
                  {notice.map((item, i) => (
                    <li key={item} className="flex gap-4 text-base text-foreground/80 font-light leading-relaxed">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                        {i + 1}
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="pt-2">
                  {renderNext(r("wizard.understood"))}
                </div>
              </form>
            )}

            {/* 1 — Coordonnées */}
            {step === 1 && (
              <form onSubmit={next} className="space-y-6">
                <h3 className="text-2xl font-serif font-bold text-foreground">{r("wizard.contactTitle")}</h3>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cl-name" className={LABEL_CLASS}>{r("form.fields.name.label")}</label>
                    <Input id="cl-name" required minLength={2} maxLength={120} value={data.name} onChange={set("name")} placeholder={r("form.fields.name.placeholder")} className={`h-12 ${FIELD_CLASS}`} />
                  </div>
                  <div>
                    <label htmlFor="cl-email" className={LABEL_CLASS}>{r("form.fields.email.label")}</label>
                    <Input id="cl-email" type="email" required maxLength={160} value={data.email} onChange={set("email")} placeholder={r("form.fields.email.placeholder")} className={`h-12 ${FIELD_CLASS}`} />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="cl-phone" className={LABEL_CLASS}>{r("form.fields.phone.label")}</label>
                    <Input id="cl-phone" type="tel" maxLength={40} value={data.phone} onChange={set("phone")} placeholder={r("form.fields.phone.placeholder")} className={`h-12 ${FIELD_CLASS}`} />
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
                  {renderNext(r("wizard.continue"))}
                </div>
              </form>
            )}

            {/* 2 — Situation */}
            {step === 2 && (
              <form onSubmit={next} className="space-y-6">
                <h3 className="text-2xl font-serif font-bold text-foreground">{r("wizard.situationTitle")}</h3>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cl-location" className={LABEL_CLASS}>{r("form.fields.location.label")}</label>
                    <Input id="cl-location" required maxLength={160} value={data.location} onChange={set("location")} placeholder={r("form.fields.location.placeholder")} className={`h-12 ${FIELD_CLASS}`} />
                  </div>
                  <div>
                    <label htmlFor="cl-type" className={LABEL_CLASS}>{r("form.fields.problemType.label")}</label>
                    <Select value={data.problemType} onValueChange={(v) => setData((d) => ({ ...d, problemType: v }))}>
                      <SelectTrigger id="cl-type" className={`h-12 ${FIELD_CLASS}`}>
                        <SelectValue placeholder={r("form.fields.problemType.placeholder")} />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(PROBLEM_LABELS_FR).map((k) => (
                          <SelectItem key={k} value={k}>{typeLabel(k)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <label htmlFor="cl-desc" className={LABEL_CLASS}>{r("form.fields.description.label")}</label>
                  <Textarea id="cl-desc" required minLength={20} maxLength={4000} rows={6} value={data.description} onChange={set("description")} placeholder={r("form.fields.description.placeholder")} className={`${FIELD_CLASS} resize-none`} />
                </div>
                <div className="flex items-center justify-between pt-2">
                  {renderBack(1)}
                  {renderNext(r("wizard.continue"))}
                </div>
              </form>
            )}

            {/* 3 — Vérification */}
            {step === 3 && (
              <form onSubmit={send} className="space-y-6">
                <div>
                  <h3 className="text-2xl font-serif font-bold text-foreground">{r("wizard.review.title")}</h3>
                  <p className="mt-2 text-sm text-muted-foreground font-light">{r("wizard.review.subtitle")}</p>
                </div>

                <dl className="divide-y divide-border/40 rounded-2xl border border-border/50 bg-muted/20">
                  {reviewRows.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-3 gap-4 px-5 py-3.5">
                      <dt className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{k}</dt>
                      <dd className="col-span-2 break-words text-sm text-foreground">{v}</dd>
                    </div>
                  ))}
                  <div className="grid grid-cols-3 gap-4 px-5 py-3.5">
                    <dt className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{r("wizard.review.description")}</dt>
                    <dd className="col-span-2 whitespace-pre-wrap break-words text-sm text-foreground">{data.description}</dd>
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
                  <span className="text-sm text-foreground/80 leading-relaxed">{r("wizard.review.confirm")}</span>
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
                        {r("form.submitting")}
                      </span>
                    ) : (
                      r("form.submit")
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
                <h3 className="text-3xl font-serif font-bold text-foreground">{r("wizard.done.title")}</h3>
                <p className="max-w-lg text-muted-foreground font-light leading-relaxed">{r("wizard.done.description")}</p>
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="text-[11px] font-bold uppercase tracking-widest text-primary transition-opacity hover:opacity-70"
                >
                  {r("wizard.done.button")}
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
