"use client";

import { Check } from "lucide-react";

/**
 * Barre d'étapes d'un assistant : seule l'étape en cours affiche son libellé.
 * Les étapes franchies sont cliquables pour revenir en arrière, sauf quand
 * `locked` est vrai (confirmation finale).
 */
export default function WizardSteps({
  labels,
  step,
  onSelect,
  locked = false,
  ariaLabel,
}: {
  labels: string[];
  step: number;
  onSelect: (index: number) => void;
  locked?: boolean;
  ariaLabel?: string;
}) {
  return (
    <ol className="mb-8 flex flex-wrap items-center gap-2" role="tablist" aria-label={ariaLabel}>
      {labels.map((label, i) => {
        const done = i < step;
        const current = i === step;
        const clickable = done && !locked;
        return (
          <li key={label} className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              role="tab"
              aria-selected={current}
              aria-label={label}
              title={label}
              disabled={!clickable}
              onClick={() => clickable && onSelect(i)}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                current
                  ? "border-primary bg-primary text-primary-foreground"
                  : done
                    ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/15"
                    : "border-border/50 text-muted-foreground/60"
              } disabled:cursor-default`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${
                  current ? "bg-white/20" : done ? "bg-primary/20" : "bg-muted"
                }`}
              >
                {done ? <Check size={11} strokeWidth={3} /> : i + 1}
              </span>
              {current && <span>{label}</span>}
            </button>
            {i < labels.length - 1 && <span className="h-px w-4 bg-border/60" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
