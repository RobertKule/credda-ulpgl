import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { routing } from "@/i18n/routing";

/** Les trois dernières publications, réduites à ce qu'affiche le menu. */
export async function GET(req: NextRequest) {
  const asked = req.nextUrl.searchParams.get("locale") ?? "";
  const locale = (routing.locales as readonly string[]).includes(asked) ? asked : routing.defaultLocale;

  try {
    const rows = await db.article.findMany({
      where: { published: true, translations: { some: { language: locale, status: "PUBLISHED" } } },
      select: {
        id: true,
        mainImage: true,
        createdAt: true,
        translations: { where: { language: locale }, select: { title: true }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      take: 3,
    });
    return NextResponse.json(
      rows.map((r) => ({ id: r.id, image: r.mainImage, date: r.createdAt, title: r.translations[0]?.title ?? "" })),
      { headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600" } }
    );
  } catch (error) {
    console.error("[API] Latest articles error:", error);
    return NextResponse.json([], { status: 500 });
  }
}
