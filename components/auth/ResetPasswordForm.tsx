"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import { resetPassword } from "@/services/password-actions";
import { AuthHeading, BUTTON, FormError, LABEL, PasswordInput, SubmitButton, useGuide } from "./fields";

/** Choix du nouveau mot de passe, depuis le lien reçu par e-mail. `token` est nul si le lien n'est plus bon. */
export default function ResetPasswordForm({ token }: { token: string | null }) {
  const t = useTranslations("LoginPage");
  const guide = useGuide();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "expired">(token ? "idle" : "expired");
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status !== "idle") return;
    const password = new FormData(e.currentTarget).get("password");
    setStatus("sending");
    setError(null);
    const res = await resetPassword({ token, password }).catch(() => ({ ok: false, code: "connection" }) as const);
    if (res.ok) return setStatus("done");
    if (res.code === "expired") return setStatus("expired");
    setStatus("idle");
    setError(res.code === "invalid" ? "password" : res.code);
  };

  const over = status === "done" || status === "expired";
  return (
    <div className="w-full max-w-md">
      <AuthHeading
        title={t(status === "done" ? "reset.done_title" : status === "expired" ? "reset.expired_title" : "reset.title")}
        guide={guide}
        mood={status === "done" ? "success" : status === "expired" || error ? "error" : undefined}
      />
      {over ? (
        <div role="status" className="mt-6 lg:mt-8">
          <p className="text-base leading-relaxed text-foreground/80">{t(status === "done" ? "reset.done" : "reset.expired")}</p>
          <Link href="/login" className={`${BUTTON} mt-7`}>
            {t(status === "done" ? "submit" : "reset.again")}
            <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      ) : (
        <form method="post" onSubmit={save} className="mt-6 space-y-5 lg:mt-8">
          <FormError id="reset-error">{error && t(`errors.${error}`)}</FormError>
          <div>
            <label htmlFor="reset-password" className={LABEL}>{t("reset.label")}</label>
            <PasswordInput
              guide={guide}
              id="reset-password"
              name="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={200}
              required
              aria-describedby="reset-hint"
              {...guide.watch("password")}
            />
            <p id="reset-hint" className="mt-2 text-sm text-foreground/70">{t("reset.hint")}</p>
          </div>
          <SubmitButton busy={status !== "idle"}>{t(status === "sending" ? "reset.saving" : "reset.submit")}</SubmitButton>
        </form>
      )}
    </div>
  );
}
