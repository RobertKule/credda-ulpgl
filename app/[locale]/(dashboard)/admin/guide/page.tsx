import { redirect } from "next/navigation";
import DocPage from "@/components/admin/shared/DocPage";
import { getGuide } from "@/lib/admin-docs";
import { auth } from "@/lib/auth";

export default async function GuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const session = await auth();
  if (!session?.user) redirect(`/${locale}/login`);
  return <DocPage title="Guide" intro="Comment faire chaque action de votre espace." sections={await getGuide(session.user.role)} />;
}
