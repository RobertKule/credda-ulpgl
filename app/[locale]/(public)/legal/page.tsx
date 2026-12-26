import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import PageTexte, { type Section } from "@/components/lecture/PageTexte";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "LegalPage" });
  return { title: t("header.title"), description: t("header.description") };
}

export default async function LegalPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "LegalPage" });
  return <PageTexte titre={t("header.title")} chapeau={t("header.description")} sections={t.raw("sections") as Section[]} />;
}
