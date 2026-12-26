import { LoginForm } from "@/components/auth/LoginForm";
import AuthShell from "@/components/auth/AuthShell";
import { loginRedirect } from "@/lib/login-redirect";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";

// Les publications mises en avant changent : la page ne doit pas être figée au build.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "LoginPage" });
  return { title: t("title"), robots: { index: false } };
}

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  const { locale } = await params;
  const { callbackUrl } = await searchParams;

  return (
    <AuthShell locale={locale}>
      <LoginForm redirectTo={loginRedirect(callbackUrl, locale)} />
    </AuthShell>
  );
}
