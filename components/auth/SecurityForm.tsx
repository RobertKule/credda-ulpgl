"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { TEXT_LINK } from "@/components/home/motion";
import { Link } from "@/navigation";
import { AuthHeading, BUTTON, FormError, LABEL, PasswordInput, SubmitButton, useGuide } from "./fields";

/** Codes de /api/user/security (et `mismatch`, vu ici) → champ à corriger. */
const FIELD_OF: Record<string, string> = { wrong: "current", password: "new", mismatch: "confirm" };
const CODES = ["session", "password", "wrong", "limited", "server"];

export default function SecurityForm({ email }: { email: string }) {
  const t = useTranslations("SecurityPage");
  const guide = useGuide();
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status !== "idle") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const fail = (code: string) => {
      setStatus("idle");
      setError(code);
      if (FIELD_OF[code]) form.querySelector<HTMLInputElement>(`#security-${FIELD_OF[code]}`)?.focus();
    };
    if (data.get("new") !== data.get("confirm")) return fail("mismatch");

    setStatus("sending");
    setError(null);
    let code = "connection";
    try {
      const res = await fetch("/api/user/security", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: data.get("current"), newPassword: data.get("new") }),
      });
      if (res.ok) {
        guide.setVisible(false);
        return setStatus("done");
      }
      const body = await res.json().catch(() => null);
      code = CODES.includes(body?.code) ? body.code : "server";
    } catch {
      // Pas de réponse : le message « connexion » reste.
    }
    fail(code);
  };

  const field = (name: "current" | "new" | "confirm", autoComplete: string, hint?: string) => {
    const wrong = !!error && FIELD_OF[error] === name;
    return (
      <div>
        <label htmlFor={`security-${name}`} className={LABEL}>{t(`fields.${name}`)}</label>
        <PasswordInput
          guide={guide}
          id={`security-${name}`}
          name={name}
          autoComplete={autoComplete}
          minLength={name === "new" ? 8 : undefined}
          maxLength={200}
          required
          aria-invalid={wrong || undefined}
          aria-describedby={[wrong && "security-error", hint && "security-hint"].filter(Boolean).join(" ") || undefined}
          {...guide.watch("password")}
          onInput={() => setError(null)}
        />
        {hint && <p id="security-hint" className="mt-2 text-sm text-foreground/70">{hint}</p>}
      </div>
    );
  };

  const done = status === "done";
  return (
    <div className="w-full max-w-md">
      <AuthHeading
        title={t(done ? "done_title" : "title")}
        guide={guide}
        mood={done ? "success" : error ? "error" : undefined}
      />
      {done ? (
        <div role="status" className="mt-6 lg:mt-8">
          <p className="text-base leading-relaxed text-foreground/80">{t("done")}</p>
          <Link href="/admin" className={`${BUTTON} mt-7`}>
            {t("dashboard")}
            <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      ) : (
        <form method="post" onSubmit={save} className="mt-6 space-y-5 lg:mt-8">
          <p className="text-base leading-relaxed text-foreground/75">
            {t.rich("account", { email, b: (c) => <strong className="break-all text-foreground">{c}</strong> })}
          </p>
          <FormError id="security-error">{error && t(`errors.${error}`)}</FormError>
          {/* Pour que le téléphone range le nouveau mot de passe avec le bon compte. */}
          <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
          {field("current", "current-password")}
          {field("new", "new-password", t("hint"))}
          {field("confirm", "new-password")}
          <SubmitButton busy={status !== "idle"}>{t(status === "sending" ? "saving" : "submit")}</SubmitButton>
          <p className="pt-2 text-[15px] text-foreground/75">
            {t("forgotten")}{" "}
            <Link href="/login" className={`${TEXT_LINK} text-primary dark:text-[#86EFAC]`}>{t("forgotten_link")}</Link>
          </p>
        </form>
      )}
    </div>
  );
}
