import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import SearchExplorer from "@/components/publications/SearchExplorer";
import { getLibrary, getPdfs, getPeople } from "@/components/publications/library-data";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "SearchPage.meta" });
  return { title: t("title"), description: t("description") };
}

export default async function SearchResultsPage({ params }: Props) {
  const { locale } = await params;
  const [docs, people, pdfs] = await Promise.all([getLibrary(locale), getPeople(locale), getPdfs(locale)]);
  return <SearchExplorer docs={docs} people={people} pdfs={pdfs} />;
}
