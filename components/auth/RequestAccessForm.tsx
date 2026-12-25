"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { TEXT_LINK } from "@/components/home/motion";
import { REQUESTED_ROLES } from "@/lib/requested-roles";
import { Link } from "@/navigation";
import { AuthHeading, FIELD, FormError, LABEL, PasswordInput, SubmitButton, useGuide } from "./fields";

/** Demande de compte : une seule page, envoyée à /api/auth/register et relue par un administrateur. */
export default function RequestAccessForm() {
  const t = useTranslations("RequestAccessPage");
  const guide = useGuide();
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status !== "idle") return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setStatus("sent");
        window.scrollTo({ top: 0 });
        return;
      }
      setError(res.status === 429 ? "limited" : res.status === 400 ? "invalid" : "connection");
    } catch {
      setError("connection");
    }
    setStatus("idle");
  };

  const optional = <span className="font-normal text-foreground/65"> {t("optional")}</span>;

  return (
    <div className="w-full max-w-2xl">
      <AuthHeading title={t(status === "sent" ? "sent.title" : "title")} guide={guide} mood={status === "sent" ? "success" : error ? "error" : undefined} />

      {status === "sent" ? (
        <div role="status" className="mt-8">
          <p className="max-w-prose text-lg leading-relaxed text-foreground/80">{t("sent.text")}</p>
          <Link href="/" className={`${TEXT_LINK} mt-7 text-foreground`}>
            <ArrowLeft size={16} aria-hidden />
            {t("sent.back")}
          </Link>
        </div>
      ) : (
        <form method="post" onSubmit={send} className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:mt-8">
          <div>
            <label htmlFor="ra-name" className={LABEL}>{t("name")}</label>
            <input id="ra-name" name="name" autoComplete="name" minLength={2} maxLength={120} required className={FIELD} {...guide.watch("email")} />
          </div>
          <div>
            <label htmlFor="ra-email" className={LABEL}>{t("email")}</label>
            <input id="ra-email" name="email" type="email" autoComplete="email" maxLength={200} required placeholder={t("email_example")} className={FIELD} {...guide.watch("email")} />
          </div>
          <div>
            <label htmlFor="ra-role" className={LABEL}>{t("role")}</label>
            <select id="ra-role" name="requestedRole" required defaultValue="" className={FIELD}>
              <option value="" disabled>{t("choose")}</option>
              {REQUESTED_ROLES.map((r) => (
                <option key={r} value={r}>{t(`roles.${r}`)}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ra-org" className={LABEL}>{t("organization")}{optional}</label>
            <input id="ra-org" name="organization" autoComplete="organization" maxLength={200} className={FIELD} {...guide.watch("email")} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ra-why" className={LABEL}>{t("why")}</label>
            <textarea id="ra-why" name="bio" rows={3} maxLength={2000} required aria-describedby="ra-why-hint" className={`${FIELD} !h-auto min-h-24 py-3 leading-relaxed`} {...guide.watch("email")} />
            <p id="ra-why-hint" className="mt-2 text-sm text-foreground/70">{t("why_hint")}</p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ra-password" className={LABEL}>{t("password")}</label>
            <PasswordInput guide={guide} id="ra-password" name="password" autoComplete="new-password" minLength={8} maxLength={200} required aria-describedby="ra-password-hint" {...guide.watch("password")} />
            <p id="ra-password-hint" className="mt-2 text-sm text-foreground/70">{t("password_hint")}</p>
          </div>
          {/* Piège à robots : invisible et hors du parcours au clavier */}
          <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
            <input name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <div className="empty:hidden sm:col-span-2">
            <FormError id="ra-error">{error && t(`errors.${error}`)}</FormError>
          </div>
          <div className="sm:col-span-2 sm:max-w-xs">
            <SubmitButton busy={status !== "idle"}>{t(status === "sending" ? "sending" : "submit")}</SubmitButton>
          </div>
          <p className="text-[15px] text-foreground/75 sm:col-span-2">
            {t("have_account")}{" "}
            <Link href="/login" className={`${TEXT_LINK} text-primary dark:text-[#86EFAC]`}>{t("login")}</Link>
          </p>
        </form>
      )}
    </div>
  );
}
