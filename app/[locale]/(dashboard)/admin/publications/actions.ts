"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { uploadFile } from "@/lib/storage";
import { optimizeImageBuffer } from "@/lib/optimize-image-server";
import { Domain, ContentStatus } from "@prisma/client";
import { z } from "zod";
import { requireRole, EDITOR_ROLES } from "@/lib/authz";
import { readUpload } from "@/lib/upload-validation";

// ─── File Upload ─────────────────────────────────────────────────────────────
export async function uploadPublicationMedia(formData: FormData): Promise<{ url?: string; error?: string }> {
  try {
    await requireRole(EDITOR_ROLES);
    const file = await readUpload(formData.get("file"), ["image", "pdf"]);
    // Les images sont redimensionnées (1920 px max) et converties en WebP avant stockage.
    const img = await optimizeImageBuffer(file.buffer, file.fileName, file.mimeType);
    const url = await uploadFile(img.buffer, img.fileName, img.mimeType, "publications");
    return { url };
  } catch (error: unknown) {
    return { error: error instanceof Error ? error.message : "Erreur inconnue" };
  }
}

// ─── Shared Types ────────────────────────────────────────────────────────────
export interface PublicationFormData {
  title: string;
  type: Domain;         // "RESEARCH" | "CLINICAL"
  categorySlug: string;
  shortDescription: string;
  content: string;
  status: ContentStatus;       // "PUBLISHED" | "DRAFT"
  imageUrl?: string | null;
  pdfUrl?: string | null;
  /** Date de publication choisie dans l'administration (AAAA-MM-JJ). */
  publishedAt?: string | null;
}

const publicationSchema = z.object({
  title: z.string().trim().min(1, "Titre requis").max(300),
  type: z.nativeEnum(Domain),
  categorySlug: z.string().trim().min(1, "Catégorie requise").max(120),
  shortDescription: z.string().max(2000),
  content: z.string().max(500_000),
  status: z.nativeEnum(ContentStatus),
  imageUrl: z.string().max(2000).regex(/^(https?:\/\/|\/)/).nullish(),
  pdfUrl: z.string().max(2000).regex(/^(https?:\/\/|\/)/).nullish(),
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullish(),
});

// ─── Helpers ─────────────────────────────────────────────────────────────────
function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

async function findOrCreateCategory(slug: string, name: string) {
  const existing = await db.category.findUnique({ where: { slug } });
  if (existing) return existing;

  return db.category.create({
    data: {
      slug,
      translations: {
        create: [
          { language: "fr", name },
          { language: "en", name },
          { language: "sw", name },
        ],
      },
    },
  });
}

// ─── Create Article ──────────────────────────────────────────────────────────
export async function createArticleAction(input: PublicationFormData) {
  await requireRole(EDITOR_ROLES);
  const data = publicationSchema.parse(input);
  const slug = `${slugify(data.title)}-${Date.now()}`;
  const catSlug = slugify(data.categorySlug);

  const category = await findOrCreateCategory(catSlug, data.categorySlug);

  const article = await db.article.create({
    data: {
      slug,
      domain: data.type,
      published: data.status === ContentStatus.PUBLISHED,
      mainImage: data.imageUrl ?? null,
      videoUrl: data.pdfUrl ?? null,
      categoryId: category.id,
      publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
      translations: {
        create: [
          {
            language: "fr",
            title: data.title,
            content: data.content,
            excerpt: data.shortDescription,
            status: data.status,
          },
          {
            language: "en",
            title: data.title,
            content: data.content,
            excerpt: data.shortDescription,
            status: data.status,
          },
          {
            language: "sw",
            title: data.title,
            content: data.content,
            excerpt: data.shortDescription,
            status: data.status,
          },
        ],
      },
    },
  });

  revalidatePath("/", "layout");
  return { success: true, id: article.id };
}

// ─── Update Article ──────────────────────────────────────────────────────────
export async function updateArticleAction(
  id: string,
  input: PublicationFormData
) {
  await requireRole(EDITOR_ROLES);
  const data = publicationSchema.parse(input);
  const catSlug = slugify(data.categorySlug);
  const category = await findOrCreateCategory(catSlug, data.categorySlug);

  await db.article.update({
    where: { id },
    data: {
      domain: data.type,
      published: data.status === ContentStatus.PUBLISHED,
      mainImage: data.imageUrl ?? null,
      videoUrl: data.pdfUrl ?? null,
      categoryId: category.id,
      // Champ vide : on revient a la date de creation comme date affichee.
      publishedAt: data.publishedAt ? new Date(data.publishedAt) : null,
    },
  });

  // Le formulaire porte sur le français. L'anglais et le swahili ne suivent que
  // s'ils étaient une simple copie du français : une vraie traduction est gardée.
  const previous = await db.articleTranslation.findMany({ where: { articleId: id } });
  const oldFr = previous.find((t) => t.language === "fr");

  for (const lang of ["fr", "en", "sw"]) {
    const current = previous.find((t) => t.language === lang);
    const isTranslated =
      lang !== "fr" && !!current && !!oldFr && (current.title !== oldFr.title || current.content !== oldFr.content);
    await db.articleTranslation.upsert({
      where: { articleId_language: { articleId: id, language: lang } },
      create: {
        articleId: id,
        language: lang,
        title: data.title,
        content: data.content,
        excerpt: data.shortDescription,
        status: data.status,
      },
      update: isTranslated
        ? { status: data.status }
        : {
            title: data.title,
            content: data.content,
            excerpt: data.shortDescription,
            status: data.status,
          },
    });
  }

  revalidatePath("/", "layout");
  return { success: true };
}

// ─── Delete Article ──────────────────────────────────────────────────────────
export async function deleteArticleAction(id: string) {
  await requireRole(EDITOR_ROLES);
  await db.article.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { success: true };
}
