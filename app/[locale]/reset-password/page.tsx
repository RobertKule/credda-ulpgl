import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import AuthShell from "@/components/auth/AuthShell";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";
import { isResetLinkValid } from "@/services/password-actions";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "LoginPage" });
  // L'adresse contient le lien secret : elle ne doit pas partir vers d'autres sites.
  return { title: t("reset.title"), robots: { index: false }, referrer: "no-referrer" };
}

export default async function ResetPasswordPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { token } = await searchParams;
  const valid = await isResetLinkValid(token);
  return (
    <AuthShell locale={locale}>
      <ResetPasswordForm token={valid ? (token as string) : null} />
    </AuthShell>
  );
}
