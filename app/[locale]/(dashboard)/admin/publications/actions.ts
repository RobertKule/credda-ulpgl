"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { uploadFile } from "@/lib/storage";
import { optimizeImageBuffer } from "@/lib/optimize-image-server";
import { Domain, ContentStatus } from "@prisma/client";
import { z } from "zod";
import { requireRole, EDITOR_ROLES } from "@/lib/authz";
import { readUpload } from "@/lib/upload-validation";
import { ARTICLE_LANGS, publicationBlocker, type ArticleText, type ArticleTexts } from "@/lib/article-translations";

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
  /** Le français est porté par title, shortDescription et content. */
  translations: { en: ArticleText; sw: ArticleText };
}

export type PublicationResult = { success: true; id: string } | { success: false; error: string };

const textSchema = z.object({
  title: z.string().trim().max(300),
  excerpt: z.string().max(2000),
  content: z.string().max(500_000),
});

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
  translations: z.object({ en: textSchema, sw: textSchema }),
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

function toTexts(data: PublicationFormData): ArticleTexts {
  return {
    fr: { title: data.title, excerpt: data.shortDescription, content: data.content },
    ...data.translations,
  };
}

/** Sans les trois langues, l'article ne peut être enregistré qu'en brouillon. */
function refusal(data: PublicationFormData): string | null {
  return data.status === ContentStatus.PUBLISHED ? publicationBlocker(toTexts(data)) : null;
}

// ─── Create Article ──────────────────────────────────────────────────────────
export async function createArticleAction(input: PublicationFormData): Promise<PublicationResult> {
  await requireRole(EDITOR_ROLES);
  const data = publicationSchema.parse(input);
  const blocked = refusal(data);
  if (blocked) return { success: false, error: blocked };
  const texts = toTexts(data);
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
        create: ARTICLE_LANGS.map((language) => ({ language, ...texts[language], status: data.status })),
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
): Promise<PublicationResult> {
  await requireRole(EDITOR_ROLES);
  const data = publicationSchema.parse(input);
  const blocked = refusal(data);
  if (blocked) return { success: false, error: blocked };
  const texts = toTexts(data);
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

  // Chaque langue garde exactement ce que montre son onglet dans le formulaire.
  for (const language of ARTICLE_LANGS) {
    const fields = { ...texts[language], status: data.status };
    await db.articleTranslation.upsert({
      where: { articleId_language: { articleId: id, language } },
      create: { articleId: id, language, ...fields },
      update: fields,
    });
  }

  revalidatePath("/", "layout");
  return { success: true, id };
}

// ─── Delete Article ──────────────────────────────────────────────────────────
export async function deleteArticleAction(id: string) {
  await requireRole(EDITOR_ROLES);
  await db.article.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { success: true };
}
