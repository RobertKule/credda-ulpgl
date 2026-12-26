import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { hasRole, EDITOR_ROLES } from "@/lib/authz";
import { db } from "@/lib/db";
import { publicationBlocker, readTexts } from "@/lib/article-translations";

type Props = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Props) {
  const session = await auth();
  if (!hasRole(session, EDITOR_ROLES)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const current = await db.article.findUnique({ where: { id }, include: { translations: true } });
    if (!current) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const nextPublished =
      typeof body.published === "boolean" ? body.published : !current.published;

    const blocked = nextPublished ? publicationBlocker(readTexts(current.translations)) : null;
    if (blocked) return NextResponse.json({ error: blocked }, { status: 422 });

    const article = await db.article.update({
      where: { id },
      data: { published: nextPublished }
    });

    revalidatePath("/[locale]/admin/articles", "layout");
    revalidatePath("/[locale]/research", "layout");
    revalidatePath("/[locale]", "layout");

    return NextResponse.json(article);
  } catch (e: any) {
    console.error("PATCH publish", e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
