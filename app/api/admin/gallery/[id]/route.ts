// app/api/admin/gallery/[id]/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { hasRole, EDITOR_ROLES } from "@/lib/authz";

const patchSchema = z.object({
  src: z.string().url().optional(),
  category: z.string().min(1).optional(),
  order: z.number().int().optional(),
  featured: z.boolean().optional(),
});

// ✅ FORCER nodejs runtime
export const runtime = 'nodejs';

interface Props {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: Props) {
  try {
    const session = await auth();
    if (!hasRole(session, EDITOR_ROLES)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    
    const image = await db.galleryImage.findUnique({
      where: { id }
    });

    if (!image) {
      return NextResponse.json(
        { error: "Image non trouvée" },
        { status: 404 }
      );
    }

    return NextResponse.json(image);
  } catch (error) {
    console.error("Erreur GET image:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, { params }: Props) {
  try {
    const session = await auth();
    if (!hasRole(session, EDITOR_ROLES)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const parsed = patchSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides" }, { status: 400 });
    }

    const image = await db.galleryImage.update({
      where: { id },
      data: parsed.data
    });

    return NextResponse.json(image);
  } catch (error) {
    console.error("Erreur PATCH image:", error);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: Props) {
  try {
    const session = await auth();
    if (!hasRole(session, EDITOR_ROLES)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    await db.galleryImage.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erreur DELETE image:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression" },
      { status: 500 }
    );
  }
}