"use client";

import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { m as motion, AnimatePresence } from "framer-motion";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PanelStep {
  label: string;
  hint?: string;
}

interface SidePanelProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  /** Photo du CREDDA affichée dans la colonne de gauche (grands écrans). */
  image?: string;
  /** Une phrase utile à la personne qui remplit le formulaire. */
  help?: string;
  steps?: PanelStep[];
  step?: number;
  onStep?: (step: number) => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Panneau de droite commun à tous les formulaires de l'administration :
 * 70 % de l'écran sur ordinateur, toute la largeur sur téléphone et tablette.
 */
export default function SidePanel({
  open,
  onClose,
  title,
  subtitle,
  image,
  help,
  steps,
  step = 1,
  onStep,
  footer,
  children,
}: SidePanelProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  // Clavier : Échap ferme, Tab reste dans le panneau, le focus revient au bouton d'origine.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return closeRef.current();
      if (e.key !== "Tab" || !panelRef.current) return;
      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panelRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open]);

  // Chaque étape commence en haut.
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [step]);

  const hasAside = !!(image || help || steps);

  // Rattaché au corps de la page : aucun menu ne peut passer par-dessus.
  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <React.Fragment key="side-panel">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            aria-hidden
            className="fixed inset-0 z-[110] bg-slate-950/55"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            data-lenis-prevent
            className="fixed inset-y-0 right-0 z-[111] flex w-full flex-col bg-white shadow-2xl outline-none dark:bg-zinc-950 lg:w-[70vw]"
          >
            <header className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-zinc-800 sm:px-8">
              <div className="min-w-0">
                <h2 id={titleId} className="font-serif text-xl font-bold leading-tight text-slate-900 dark:text-white sm:text-2xl">
                  {title}
                </h2>
                {subtitle && <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer le panneau"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-green-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <div className="flex min-h-0 flex-1">
              {hasAside && (
                <aside className="hidden w-72 shrink-0 flex-col overflow-y-auto border-r border-slate-200 bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900/60 lg:flex">
                  {image && (
                    <div className="relative h-44 w-full shrink-0">
                      <Image src={image} alt="" fill sizes="288px" className="object-cover" />
                    </div>
                  )}
                  {steps && (
                    <ol className="space-y-1 p-4">
                      {steps.map((s, i) => {
                        const n = i + 1;
                        return (
                          <li key={s.label}>
                            <button
                              type="button"
                              onClick={() => onStep?.(n)}
                              aria-current={n === step ? "step" : undefined}
                              className={cn(
                                "flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors",
                                n === step ? "bg-white shadow-sm dark:bg-zinc-800" : "hover:bg-white/70 dark:hover:bg-zinc-800/50"
                              )}
                            >
                              <StepMark n={n} step={step} />
                              <span>
                                <span className="block text-sm font-bold text-slate-900 dark:text-white">{s.label}</span>
                                {s.hint && <span className="mt-0.5 block text-xs leading-snug text-slate-600 dark:text-zinc-400">{s.hint}</span>}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                  {help && (
                    <p className="mt-auto border-t border-slate-200 p-5 text-xs leading-relaxed text-slate-600 dark:border-zinc-800 dark:text-zinc-400">
                      {help}
                    </p>
                  )}
                </aside>
              )}

              <div className="flex min-w-0 flex-1 flex-col">
                {steps && (
                  <ol className="flex shrink-0 gap-2 border-b border-slate-200 px-5 py-3 dark:border-zinc-800 lg:hidden">
                    {steps.map((s, i) => (
                      <li key={s.label} className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onStep?.(i + 1)}
                          aria-current={i + 1 === step ? "step" : undefined}
                          className="w-full py-1 text-left"
                        >
                          <span className={cn("block h-1 rounded-full", i + 1 <= step ? "bg-green-800 dark:bg-green-600" : "bg-slate-200 dark:bg-zinc-800")} />
                          <span className={cn("mt-1.5 block truncate text-xs font-semibold", i + 1 === step ? "text-slate-900 dark:text-white" : "text-slate-500 dark:text-zinc-400")}>
                            {s.label}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                )}
                <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 sm:py-8">
                  <div className="mx-auto h-full w-full max-w-4xl">{children}</div>
                </div>
              </div>
            </div>

            {footer && (
              <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-4 dark:border-zinc-800 dark:bg-zinc-950 sm:px-8">
                {footer}
              </footer>
            )}
          </motion.div>
        </React.Fragment>
      )}
    </AnimatePresence>,
    document.body
  );
}

function StepMark({ n, step }: { n: number; step: number }) {
  return (
    <span
      className={cn(
        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums",
        n < step && "bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-300",
        n === step && "bg-green-800 text-white",
        n > step && "bg-slate-200 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400"
      )}
    >
      {n < step ? <Check className="h-4 w-4" aria-label="Étape passée" /> : n}
    </span>
  );
}

/** Groupe repliable, sans JavaScript : fonctionne au clavier et au toucher. */
export function FormSection({
  title,
  hint,
  defaultOpen = true,
  children,
}: {
  title: string;
  hint?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details open={defaultOpen} className="group/section rounded-2xl border border-slate-200 dark:border-zinc-800">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 focus-visible:ring-2 focus-visible:ring-green-700 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-sm font-bold text-slate-900 dark:text-white">{title}</span>
          {hint && <span className="mt-0.5 block text-xs text-slate-600 dark:text-zinc-400">{hint}</span>}
        </span>
        <span aria-hidden className="relative h-3 w-3 shrink-0 text-slate-500">
          <span className="absolute left-0 top-1/2 h-0.5 w-3 -translate-y-1/2 bg-current" />
          <span className="absolute left-0 top-1/2 h-0.5 w-3 -translate-y-1/2 rotate-90 bg-current transition-transform duration-300 group-open/section:rotate-0" />
        </span>
      </summary>
      <div className="px-5 pb-5 pt-1">{children}</div>
    </details>
  );
}

/** Bas de panneau d'un formulaire en étapes : reculer, avancer, enregistrer. */
export function StepFooter({
  step,
  total,
  onPrev,
  onNext,
  onSubmit,
  pending,
  submitLabel = "Enregistrer",
}: {
  step: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onSubmit: () => void;
  pending?: boolean;
  submitLabel?: string;
}) {
  const last = step === total;
  return (
    <>
      <button
        type="button"
        onClick={onPrev}
        disabled={pending}
        className="min-h-11 rounded-xl px-5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:text-zinc-300 dark:hover:bg-zinc-800"
      >
        {step === 1 ? "Annuler" : "Précédent"}
      </button>
      <button
        type="button"
        onClick={last ? onSubmit : onNext}
        disabled={pending}
        className="min-h-11 rounded-xl bg-green-800 px-6 text-sm font-bold text-white transition-colors hover:bg-green-900 focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2 disabled:opacity-60"
      >
        {last ? (pending ? "Enregistrement…" : submitLabel) : "Continuer"}
      </button>
    </>
  );
}
