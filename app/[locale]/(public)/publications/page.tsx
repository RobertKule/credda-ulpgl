import type { Metadata } from "next";
import { localePageMetadata } from "@/lib/page-metadata";
import LibraryExplorer from "@/components/publications/LibraryExplorer";
import { getLibrary } from "@/components/publications/library-data";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return localePageMetadata(locale, "publications");
}

export default async function PublicationsPage({ params }: Props) {
  const { locale } = await params;
  return <LibraryExplorer docs={await getLibrary(locale)} />;
}
