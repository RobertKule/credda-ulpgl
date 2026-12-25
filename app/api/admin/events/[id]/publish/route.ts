import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { hasRole, EDITOR_ROLES } from "@/lib/authz";
import { db } from "@/lib/db";

type Props = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Props) {
  const session = await auth();
  if (!hasRole(session, EDITOR_ROLES)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const current = await db.event.findUnique({ where: { id } });
    if (!current) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const nextPublished =
      typeof body.isPublished === "boolean" ? body.isPublished : !current.isPublished;

    const event = await db.event.update({
      where: { id },
      data: { isPublished: nextPublished }
    });

    revalidatePath("/[locale]/events", "layout");
    revalidatePath("/[locale]/admin", "layout");

    return NextResponse.json(event);
  } catch (e: any) {
    console.error("PATCH event publish", e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
