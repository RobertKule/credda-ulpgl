"use client";

import React, { useState } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ArrowUpRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { sendContactMessage } from "@/services/contact-actions";
import { toast } from "react-hot-toast";

interface ContactFormProps {
  t: {
    fields: {
      name: { label: string; placeholder: string };
      email: { label: string; placeholder: string };
      subject: { label: string; placeholder: string };
      requestType: {
        label: string;
        placeholder: string;
        options: Record<string, string>;
      };
      message: { label: string; placeholder: string };
    };
    submit: string;
    submitting: string;
    success: {
      title: string;
      description: string | React.ReactNode;
      button: string;
    };
    title: string;
    secure: string;
  };
}

/* Champs posés directement sur le fond : seule la surface de saisie est
   visible, sans carte ni encadré, pour une lecture calme et institutionnelle. */
const FIELD_CLASS =
  "w-full bg-foreground/[0.04] dark:bg-white/[0.04] border border-border/40 rounded-lg " +
  "placeholder:text-muted-foreground/50 text-sm font-medium text-foreground " +
  "transition-colors duration-300 hover:border-border/70 " +
  "focus:bg-foreground/[0.06] dark:focus:bg-white/[0.06] focus:border-primary/50 " +
  "focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-0 outline-none";

const LABEL_CLASS =
  "block text-sm font-medium text-foreground/80 mb-2 transition-colors " +
  "group-focus-within/field:text-primary";

export default function ContactForm({ t }: ContactFormProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [requestType, setRequestType] = useState<string>("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!requestType) {
      toast.error("Veuillez sélectionner un type de demande.");
      return;
    }

    setStatus("loading");

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      subject: `[${requestType}] ${formData.get("subject") as string}`,
      message: formData.get("message") as string,
    };

    try {
      const res = await sendContactMessage(data);
      if (res.success) {
        setStatus("success");
      } else {
        setStatus("error");
        toast.error(res.error || "Une erreur est survenue.");
      }
    } catch {
      setStatus("error");
      toast.error("Erreur réseau. Veuillez réessayer.");
    }
  }

  return (
    <div className="relative w-full">
      <AnimatePresence mode="wait">
        {status === "success" ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1, transition: { duration: 0.5 } }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.3 } }}
            className="flex flex-col items-center text-center space-y-8 py-20"
            role="status"
            aria-live="polite"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="w-20 h-20 rounded-full flex items-center justify-center bg-primary/10 text-primary border border-primary/20"
            >
              <CheckCircle2 size={40} />
            </motion.div>
            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-serif font-bold tracking-tight text-foreground">
                {t.success.title}
              </h2>
              <div className="text-sm text-muted-foreground font-light max-w-sm mx-auto leading-relaxed">
                {t.success.description}
              </div>
            </div>
            <Button
              onClick={() => { setStatus("idle"); setRequestType(""); }}
              className="rounded-full bg-primary text-primary-foreground uppercase font-black text-[10px] tracking-widest px-10 py-6 hover:bg-primary/90 transition-colors"
            >
              {t.success.button}
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.5 } }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            className="w-full"
          >
            {/* En-tête léger : intitulé du formulaire et état de la transmission */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              <h2 className="text-xl md:text-2xl font-serif font-bold text-foreground">
                {t.title}
              </h2>
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                </span>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">
                  {t.secure}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
                <div className="group/field">
                  <label htmlFor="contact-name" className={LABEL_CLASS}>{t.fields.name.label}</label>
                  <Input
                    id="contact-name"
                    name="name"
                    placeholder={t.fields.name.placeholder}
                    required
                    autoComplete="name"
                    className={`${FIELD_CLASS} h-12`}
                  />
                </div>
                <div className="group/field">
                  <label htmlFor="contact-email" className={LABEL_CLASS}>{t.fields.email.label}</label>
                  <Input
                    id="contact-email"
                    name="email"
                    type="email"
                    placeholder={t.fields.email.placeholder}
                    required
                    autoComplete="email"
                    className={`${FIELD_CLASS} h-12`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
                <div className="group/field">
                  <label htmlFor="contact-type" className={LABEL_CLASS}>{t.fields.requestType.label}</label>
                  <Select value={requestType} onValueChange={setRequestType}>
                    <SelectTrigger id="contact-type" className={`${FIELD_CLASS} h-12`}>
                      <SelectValue placeholder={t.fields.requestType.placeholder} />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-border/40 bg-card/95 backdrop-blur-xl">
                      {Object.entries(t.fields.requestType.options).map(([key, value]) => (
                        <SelectItem key={key} value={key} className="text-sm cursor-pointer">
                          {value as string}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="group/field">
                  <label htmlFor="contact-subject" className={LABEL_CLASS}>{t.fields.subject.label}</label>
                  <Input
                    id="contact-subject"
                    name="subject"
                    placeholder={t.fields.subject.placeholder}
                    required
                    className={`${FIELD_CLASS} h-12`}
                  />
                </div>
              </div>

              <div className="group/field">
                <label htmlFor="contact-message" className={LABEL_CLASS}>{t.fields.message.label}</label>
                <Textarea
                  id="contact-message"
                  name="message"
                  placeholder={t.fields.message.placeholder}
                  required
                  className={`${FIELD_CLASS} min-h-[170px] resize-none font-light py-3`}
                />
              </div>

              <div className="pt-2 flex justify-center md:justify-end">
                <Button
                  type="submit"
                  disabled={status === "loading"}
                  className="group/submit h-14 w-full md:w-auto pl-8 pr-3 rounded-full bg-primary text-primary-foreground text-[11px] font-black uppercase tracking-[0.2em] hover:bg-primary/90 disabled:opacity-70 transition-colors shadow-lg shadow-primary/20"
                >
                  {status === "loading" ? (
                    <span className="flex items-center justify-center gap-3">
                      <Loader2 className="animate-spin" size={18} /> {t.submitting}
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-4">
                      {t.submit}
                      <span className="w-9 h-9 rounded-full bg-primary-foreground/15 flex items-center justify-center transition-transform duration-300 group-hover/submit:rotate-45">
                        <ArrowUpRight size={16} />
                      </span>
                    </span>
                  )}
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
