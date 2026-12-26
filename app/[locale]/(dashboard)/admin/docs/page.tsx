import { redirect } from "next/navigation";
import DocPage from "@/components/admin/shared/DocPage";
import { getProjectDocs } from "@/lib/admin-docs";
import { auth } from "@/lib/auth";
import { ADMIN_ROLES, hasRole } from "@/lib/authz";

export default async function DocsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const session = await auth();
  if (!session?.user) redirect(`/${locale}/login`);
  if (!hasRole(session, ADMIN_ROLES)) redirect(`/${locale}/admin`);
  return <DocPage title="Documentation" intro="Le projet : ce qu’il contient et comment le faire tourner." sections={await getProjectDocs()} />;
}
