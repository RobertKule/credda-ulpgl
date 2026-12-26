"use server"

import { db } from "@/lib/db";
import { requireRole, EDITOR_ROLES } from "@/lib/authz";
import { revalidatePath } from "next/cache";
import { ApiResponse } from "@/types/api";
import { withSafeAction } from "@/lib/safe-action";
import { galleryImageSchema, updateGalleryImageSchema } from "@/schemas/gallery";
import { GalleryImage } from "@prisma/client";

export async function createGalleryImage(rawData: unknown): Promise<ApiResponse<GalleryImage>> {
  return withSafeAction("createGalleryImage", async () => {
    await requireRole(EDITOR_ROLES);
    const data = galleryImageSchema.parse(rawData);
    const { src, category, featured, translations, files } = data;

    const image = await db.galleryImage.create({
      data: {
        src,
        category,
        featured,
        order: 0,
        translations: {
          create: translations
        },
        files: files?.length ? {
          create: files
        } : undefined
      }
    });

    revalidatePath("/[locale]/admin/gallery", "layout");
    revalidatePath("/[locale]/gallery", "layout");
    return image;
  }, "Erreur lors de l'ajout de l'image à la galerie");
}

export async function updateGalleryImage(rawData: unknown): Promise<ApiResponse<GalleryImage>> {
  return withSafeAction("updateGalleryImage", async () => {
    await requireRole(EDITOR_ROLES);
    const data = updateGalleryImageSchema.parse(rawData);
    const { id, src, category, featured, translations, files } = data;

    // Le formulaire recopie le texte français dans les trois langues : une vraie
    // traduction (différente de l'ancien français) ne doit pas être écrasée.
    const existing = await db.galleryImageTranslation.findMany({ where: { galleryImageId: id } });
    const oldFr = existing.find((t) => t.language === "fr");
    const kept = (language: string) => {
      const old = existing.find((t) => t.language === language);
      return language !== "fr" && !!old && !!oldFr
        && (old.title !== oldFr.title || (old.description ?? "") !== (oldFr.description ?? ""));
    };

    const image = await db.galleryImage.update({
      where: { id },
      data: {
        src,
        category,
        featured,
        translations: {
          upsert: translations.filter((t) => !kept(t.language)).map((t) => ({
            where: { galleryImageId_language: { galleryImageId: id, language: t.language } },
            create: t,
            update: { title: t.title, description: t.description },
          })),
        },
        files: files?.length ? {
          deleteMany: {},
          create: files
        } : undefined
      }
    });

    revalidatePath("/[locale]/admin/gallery", "layout");
    revalidatePath("/[locale]/gallery", "layout");
    return image;
  }, "Erreur lors de la mise à jour de l'image");
}

export async function deleteGalleryImage(id: string): Promise<ApiResponse<{ id: string }>> {
  return withSafeAction("deleteGalleryImage", async () => {
    await requireRole(EDITOR_ROLES);
    await db.galleryImage.delete({ where: { id } });
    revalidatePath("/[locale]/admin/gallery", "layout");
    revalidatePath("/[locale]/gallery", "layout");
    return { id };
  }, "Impossible de supprimer l'image");
}