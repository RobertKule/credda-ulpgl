"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

const ALLOWED_ROLES = ["ADMIN", "EDITOR", "SUPERADMIN"];

export async function getAnnouncements() {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    throw new Error("Accès non autorisé");
  }

  return db.announcement.findMany({
    include: {
      announcementTranslations: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });
}

export async function createAnnouncement(data: {
  titleFr: string; titleEn: string; titleSw: string;
  contentFr: string; contentEn: string; contentSw: string;
  priority: "INFO" | "WARNING" | "CRITICAL";
  targetAudience: string;
  isPersistent: boolean;
  expiresAt?: string;
  status: string;
}) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    throw new Error("Accès non autorisé");
  }

  const isActive = data.status === "ACTIVE";

  const newAnn = await db.announcement.create({
    data: {
      priority: data.priority,
      targetAudience: data.targetAudience,
      isPersistent: data.isPersistent,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      status: data.status,
      isActive,
      announcementTranslations: {
        createMany: {
          data: [
            { language: "fr", title: data.titleFr, content: data.contentFr },
            { language: "en", title: data.titleEn, content: data.contentEn },
            { language: "sw", title: data.titleSw, content: data.contentSw }
          ]
        }
      }
    }
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/announcements");
  return { success: true, id: newAnn.id };
}

export async function updateAnnouncement(id: string, data: {
  titleFr: string; titleEn: string; titleSw: string;
  contentFr: string; contentEn: string; contentSw: string;
  priority: "INFO" | "WARNING" | "CRITICAL";
  targetAudience: string;
  isPersistent: boolean;
  expiresAt?: string;
  status: string;
}) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    throw new Error("Accès non autorisé");
  }

  const isActive = data.status === "ACTIVE";

  await db.announcement.update({
    where: { id },
    data: {
      priority: data.priority,
      targetAudience: data.targetAudience,
      isPersistent: data.isPersistent,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      status: data.status,
      isActive
    }
  });

  // Update translations individually using upsert
  const translations = [
    { language: "fr", title: data.titleFr, content: data.contentFr },
    { language: "en", title: data.titleEn, content: data.contentEn },
    { language: "sw", title: data.titleSw, content: data.contentSw }
  ];

  for (const tr of translations) {
    await db.announcementTranslation.upsert({
      where: {
        announcementId_language: {
          announcementId: id,
          language: tr.language
        }
      },
      update: {
        title: tr.title,
        content: tr.content
      },
      create: {
        announcementId: id,
        language: tr.language,
        title: tr.title,
        content: tr.content
      }
    });
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/announcements");
  return { success: true };
}

export async function deleteAnnouncement(id: string) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    throw new Error("Accès non autorisé");
  }

  await db.announcement.delete({
    where: { id }
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/announcements");
  return { success: true };
}
