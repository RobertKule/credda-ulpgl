"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { signIn } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { TEXT_LINK } from "@/components/home/motion";
import { Link } from "@/navigation";
import { requestPasswordReset } from "@/services/password-actions";
import { AuthHeading, FIELD, FormError, LABEL, PasswordInput, SubmitButton, useGuide } from "./fields";

/** Codes renvoyés par `authorize` (lib/auth.ts) → texte à afficher. */
const ERRORS: Record<string, string> = {
  INVALID: "invalid",
  CredentialsSignin: "invalid",
  PENDING: "pending",
  REJECTED: "rejected",
  RATE_LIMIT: "limited",
};
const GREEN_LINK = `${TEXT_LINK} text-primary dark:text-[#86EFAC]`;

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const t = useTranslations("LoginPage");
  const locale = useLocale();
  const router = useRouter();
  const guide = useGuide();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [view, setView] = useState<"login" | "forgot">("login");
  const [typed, setTyped] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const go = (next: "login" | "forgot") => {
    setTyped(emailRef.current?.value ?? typed);
    setView(next);
    setStatus("idle");
    setError(null);
  };
  const fail = (code: string) => {
    setStatus("idle");
    setError(code);
  };

  const logIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== "idle") return;
    setStatus("sending");
    setError(null);
    let code: string | null | undefined;
    try {
      const result = await signIn("credentials", {
        email: emailRef.current?.value.trim(),
        password: passwordRef.current?.value,
        redirect: false,
      });
      code = result ? result.error : "connection";
    } catch {
      code = "connection";
    }
    if (code) return fail(ERRORS[code] ?? (code === "connection" ? code : "server"));
    setStatus("success");
    router.push(redirectTo);
    router.refresh();
  };

  const askLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== "idle") return;
    setStatus("sending");
    setError(null);
    const email = emailRef.current?.value.trim() ?? "";
    const res = await requestPasswordReset({ email, locale }).catch(() => ({ ok: false, code: "connection" }) as const);
    if (!res.ok) return fail(res.code === "invalid" ? "email" : res.code);
    setTyped(email);
    setStatus("sent");
  };

  const email = (
    <input
      ref={emailRef}
      id="login-email"
      type="email"
      autoComplete="username"
      placeholder={t("email_example")}
      defaultValue={typed}
      required
      aria-invalid={error === "invalid" || error === "email" || error === "unknown" || undefined}
      aria-describedby={error ? "login-error" : undefined}
      {...guide.watch("email")}
      onInput={() => setError(null)}
      className={FIELD}
    />
  );

  return (
    <div className="w-full max-w-md">
      <AuthHeading
        title={t(view === "login" ? "title" : "forgot.title")}
        guide={guide}
        mood={status === "success" || status === "sent" ? "success" : error ? "error" : undefined}
      />

      {view === "login" ? (
        <form method="post" onSubmit={logIn} className="mt-6 space-y-5 lg:mt-8">
          <p className="hidden text-base leading-relaxed text-foreground/75 sm:block">{t("intro")}</p>
          <FormError id="login-error">{error && t(`errors.${error}`)}</FormError>
          <div>
            <label htmlFor="login-email" className={LABEL}>{t("email")}</label>
            {email}
          </div>
          <div>
            <div className="mb-2 flex items-baseline justify-between gap-4">
              <label htmlFor="login-password" className="text-[15px] font-semibold text-foreground">{t("password")}</label>
              <button type="button" onClick={() => go("forgot")} className={`${GREEN_LINK} !text-sm !font-medium`}>{t("forgot.link")}</button>
            </div>
            <PasswordInput
              ref={passwordRef}
              guide={guide}
              id="login-password"
              autoComplete="current-password"
              required
              aria-invalid={error === "invalid" || undefined}
              aria-describedby={error ? "login-error" : undefined}
              {...guide.watch("password")}
              onInput={() => setError(null)}
            />
          </div>
          <SubmitButton busy={status !== "idle"}>
            {t(status === "success" ? "success" : status === "sending" ? "sending" : "submit")}
          </SubmitButton>
          <p className="pt-2 text-[15px] text-foreground/75">
            {t("no_account")}{" "}
            <Link href="/request-access" className={GREEN_LINK}>{t("request")}</Link>
          </p>
        </form>
      ) : (
        <div className="mt-6 lg:mt-8">
          {status === "sent" ? (
            <div role="status" className="space-y-4 text-base leading-relaxed text-foreground/80">
              <p>{t.rich("forgot.sent", { email: typed, b: (c) => <strong className="break-all text-foreground">{c}</strong> })}</p>
              <p>
                {t("forgot.nothing")}{" "}
                <Link href="/contact" className={GREEN_LINK}>{t("forgot.contact")}</Link>
              </p>
            </div>
          ) : (
            <form method="post" onSubmit={askLink} className="space-y-5">
              <p className="text-base leading-relaxed text-foreground/75">{t("forgot.text")}</p>
              <FormError id="login-error">{error && t(`errors.${error}`)}</FormError>
              <div>
                <label htmlFor="login-email" className={LABEL}>{t("email")}</label>
                {email}
              </div>
              <SubmitButton busy={status !== "idle"}>{t(status === "sending" ? "forgot.sending" : "forgot.submit")}</SubmitButton>
            </form>
          )}
          <button type="button" onClick={() => go("login")} className={`${TEXT_LINK} mt-7 text-foreground`}>
            <ArrowLeft size={16} aria-hidden />
            {t("forgot.back")}
          </button>
        </div>
      )}
    </div>
  );
}
