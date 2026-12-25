"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { signIn } from "next-auth/react";
import { useTranslations } from "next-intl";
import { TEXT_LINK } from "@/components/home/motion";
import { Link } from "@/navigation";
import LoginGuide, { type GuideMood } from "./LoginGuide";

/** Codes renvoyés par `authorize` (lib/auth.ts) → texte à afficher. */
const ERRORS: Record<string, string> = {
  INVALID: "invalid",
  CredentialsSignin: "invalid",
  PENDING: "pending",
  REJECTED: "rejected",
  RATE_LIMIT: "limited",
};

const FIELD =
  "block h-13 w-full rounded-md border border-foreground/35 bg-background px-4 text-base text-foreground transition-[border-color,box-shadow] placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/35 aria-invalid:border-red-700 dark:aria-invalid:border-red-400";
const BUTTON =
  "group flex h-13 w-full items-center justify-center gap-3 rounded-md bg-primary px-6 text-base font-semibold text-white transition-colors hover:bg-[#14532D] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-wait disabled:opacity-70";

const noop = () => () => {};

export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const t = useTranslations("LoginPage");
  const router = useRouter();
  // Tant que la page n'est pas prête, le bouton attend : rien ne part de travers sur une connexion lente.
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [view, setView] = useState<"login" | "forgot">("login");
  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");
  const [error, setError] = useState<string | null>(null);
  const [field, setField] = useState<"email" | "password" | null>(null);
  const [visible, setVisible] = useState(false);
  const [look, setLook] = useState(0);

  const submit = async (e: React.FormEvent) => {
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
    if (code) {
      setStatus("idle");
      setError(ERRORS[code] ?? "connection");
      return;
    }
    setStatus("success");
    router.push(redirectTo);
    router.refresh();
  };

  const mood: GuideMood =
    status === "success" ? "success" : error ? "error" : field === "password" ? (visible ? "peek" : "password") : field === "email" ? "email" : "idle";

  return (
    <div className="w-full max-w-md">
      <div className="flex items-end justify-between gap-4 border-b-2 border-foreground">
        <h1 className="pb-5 font-serif text-4xl font-semibold leading-[1.05] tracking-[-0.025em] text-foreground lg:text-5xl">
          {t(view === "login" ? "title" : "forgot.title")}
        </h1>
        <LoginGuide mood={mood} look={look} className="h-24 w-auto shrink-0 lg:h-32" />
      </div>

      {view === "login" ? (
        <form method="post" onSubmit={submit} className="mt-6 space-y-5 lg:mt-8">
          <p className="hidden text-base leading-relaxed text-foreground/75 sm:block">{t("intro")}</p>

          <div role="alert">
            {error && (
              <p id="login-error" className="border-l-4 border-red-700 bg-red-50 px-4 py-3 text-[15px] leading-relaxed text-red-900 dark:border-red-400 dark:bg-red-950/50 dark:text-red-100">
                {t(`errors.${error}`)}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="login-email" className="mb-2 block text-[15px] font-semibold text-foreground">{t("email")}</label>
            <input
              ref={emailRef}
              id="login-email"
              type="email"
              autoComplete="username"
              placeholder={t("email_example")}
              required
              aria-invalid={error === "invalid" || undefined}
              aria-describedby={error ? "login-error" : undefined}
              onFocus={() => { setField("email"); setError(null); }}
              onBlur={() => setField(null)}
              onChange={(e) => setLook(e.target.value.length / 28)}
              className={FIELD}
            />
          </div>

          <div>
            <div className="mb-2 flex items-baseline justify-between gap-4">
              <label htmlFor="login-password" className="text-[15px] font-semibold text-foreground">{t("password")}</label>
              <button type="button" onClick={() => { setView("forgot"); setError(null); }} className={`${TEXT_LINK} !text-sm !font-medium text-primary dark:text-[#86EFAC]`}>
                {t("forgot.link")}
              </button>
            </div>
            <div className="relative">
              <input
                ref={passwordRef}
                id="login-password"
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                required
                aria-invalid={error === "invalid" || undefined}
                aria-describedby={error ? "login-error" : undefined}
                onFocus={() => { setField("password"); setError(null); }}
                onBlur={() => setField(null)}
                className={`${FIELD} pr-14`}
              />
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setVisible(!visible)}
                aria-pressed={visible}
                aria-label={t("show")}
                className="absolute inset-y-0 right-0 flex w-13 items-center justify-center rounded-md text-foreground/70 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {visible ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={!ready || status !== "idle"} className={BUTTON}>
            <span aria-live="polite">{t(status === "success" ? "success" : status === "sending" ? "sending" : "submit")}</span>
            {status === "idle" ? (
              <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-1" />
            ) : (
              <Loader2 size={18} aria-hidden className="animate-spin" />
            )}
          </button>

          <p className="pt-2 text-[15px] text-foreground/75">
            {t("no_account")}{" "}
            <Link href="/contact" className={`${TEXT_LINK} text-primary dark:text-[#86EFAC]`}>{t("write_us")}</Link>
          </p>
        </form>
      ) : (
        <div className="mt-6 lg:mt-8">
          <p className="text-base leading-relaxed text-foreground/75">{t("forgot.text")}</p>
          <Link href="/contact" className={`${BUTTON} mt-7`}>
            {t("forgot.contact")}
            <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-1" />
          </Link>
          <button type="button" onClick={() => setView("login")} className={`${TEXT_LINK} mt-6 text-foreground`}>
            <ArrowLeft size={16} aria-hidden />
            {t("forgot.back")}
          </button>
        </div>
      )}
    </div>
  );
}
