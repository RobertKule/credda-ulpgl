import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDashboardData } from "./dashboard-data";
import DashboardClient from "./DashboardClient";

export default async function AdminDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const session = await auth();
  if (!session?.user) redirect(`/${locale}/login`);

  const data = await getDashboardData(session.user.role, locale);
  return <DashboardClient data={data} role={session.user.role} name={session.user.name ?? ""} locale={locale} />;
}
