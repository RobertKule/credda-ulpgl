import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import AuthShell from "@/components/auth/AuthShell";
import SecurityForm from "@/components/auth/SecurityForm";
import { auth } from "@/lib/auth";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "SecurityPage" });
  return { title: t("title"), robots: { index: false } };
}

/** Changer son mot de passe : réservé aux personnes connectées. */
export default async function SecurityPage({ params }: Props) {
  const { locale } = await params;
  const session = await auth();
  if (!session?.user) redirect(`/${locale}/login?callbackUrl=/${locale}/security`);
  return (
    <AuthShell locale={locale}>
      <SecurityForm email={session.user.email ?? ""} />
    </AuthShell>
  );
}
