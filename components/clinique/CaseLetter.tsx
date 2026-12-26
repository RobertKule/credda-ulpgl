"use client";

import { PencilLine } from "lucide-react";
import { useTranslations } from "next-intl";
import css from "./dossier.module.css";

export interface CaseData {
  name: string;
  email: string;
  phone: string;
  location: string;
  problemType: string;
  description: string;
}

/** La lettre qui se remplit pendant qu'on répond. À la relecture, chaque partie se corrige d'ici. */
export default function CaseLetter({
  data,
  active,
  onEdit,
}: {
  data: CaseData;
  active: keyof CaseData | null;
  onEdit?: (step: number) => void;
}) {
  const r = useTranslations("CliniqueRequest");

  // Une réponse donnée s'écrit à l'encre ; un blanc garde son indication.
  const blank = (field: keyof CaseData, value: string) =>
    function Blank(hint: React.ReactNode) {
      return (
        <span
          className={`border-b transition-colors ${active === field ? "border-[var(--mark)] bg-[#86EFAC]/35 dark:bg-[#86EFAC]/15" : value ? "border-transparent" : "border-current/40"} ${value ? "font-semibold text-foreground" : "text-[var(--ink-soft)]"}`}
        >
          {value || hint}
        </span>
      );
    };

  const edit = (step: number, label: string) =>
    onEdit && (
      <button
        type="button"
        onClick={() => onEdit(step)}
        aria-label={label}
        className="mt-1 inline-flex min-h-11 items-center gap-2 font-sans text-[15px] font-semibold text-[var(--mark)] underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mark)]"
      >
        <PencilLine size={16} aria-hidden />
        {r("wizard.edit")}
      </button>
    );

  const type = data.problemType ? r(`form.fields.problemType.options.${data.problemType}`) : "";

  return (
    <section
      aria-label={r("letter.label")}
      className={`${css.paper} break-words px-6 py-8 font-serif text-lg leading-[1.75] shadow-[0_24px_50px_-34px_rgba(5,46,22,0.55)] sm:px-10 sm:py-11 lg:min-h-[36rem]`}
    >
      <p className="border-b border-[var(--edge)] pb-4 text-[var(--ink-soft)]">{r("letter.to")}</p>
      <div className="mt-5">
        <p>{r.rich("letter.subject", { v: blank("problemType", type) })}</p>
        <p>{r.rich("letter.place", { v: blank("location", data.location) })}</p>
        {edit(0, r("letter.editProblem"))}
      </div>
      <div className="mt-6">
        <p>{r("letter.hello")}</p>
        <p className="mt-2">{r.rich("letter.me", { v: blank("name", data.name) })}</p>
        <p
          className={`mt-3 whitespace-pre-wrap transition-colors ${active === "description" ? "bg-[#86EFAC]/35 dark:bg-[#86EFAC]/15" : ""} ${data.description ? "" : "min-h-28 text-[var(--ink-soft)]"}`}
        >
          {data.description || r("letter.story")}
        </p>
        {edit(1, r("letter.editStory"))}
      </div>
      <div className="mt-6">
        <p>{r.rich("letter.reply", { v: blank("email", data.email) })}</p>
        {(data.phone || active === "phone") && <p>{r.rich("letter.phone", { v: blank("phone", data.phone) })}</p>}
        {edit(2, r("letter.editContact"))}
      </div>
      {data.name && <p className="mt-6 text-right text-xl italic">{data.name}</p>}
    </section>
  );
}
