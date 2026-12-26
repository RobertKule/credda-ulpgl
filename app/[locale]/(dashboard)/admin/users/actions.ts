"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { uploadFile } from "@/lib/storage";
import bcrypt from "bcryptjs";

const ALLOWED_ROLES = ["ADMIN", "SUPERADMIN"];

import { Role, AccountStatus } from "@prisma/client";
import { requireRole, ADMIN_ROLES } from "@/lib/authz";
import { readUpload } from "@/lib/upload-validation";
import { sendApprovalNotification, sendRejectionNotification } from "@/services/mail-service";

/** Seul un SUPERADMIN peut créer, modifier ou supprimer un compte SUPERADMIN. */
async function assertCanManage(actorRole: string, target: { userId?: string; role?: string }) {
  if (actorRole === "SUPERADMIN") return;
  const current = target.userId
    ? await db.user.findUnique({ where: { id: target.userId }, select: { role: true } })
    : null;
  if (target.role === "SUPERADMIN" || current?.role === "SUPERADMIN") {
    throw new Error("Accès non autorisé");
  }
}

/**
 * Prévient la personne quand sa demande est acceptée ou refusée.
 * `null` : rien à envoyer (par exemple la suspension d'un compte déjà actif).
 */
async function notifyStatusChange(
  before: AccountStatus | undefined,
  user: { email: string; name: string | null; status: AccountStatus }
): Promise<boolean | null> {
  if (before === user.status) return null;
  const name = user.name || "Utilisateur";
  if (user.status === "APPROVED") return (await sendApprovalNotification(user.email, name)).success;
  if (user.status === "REJECTED" && before === "PENDING") return (await sendRejectionNotification(user.email, name)).success;
  return null;
}

export async function getUsersAndTeam() {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    throw new Error("Accès non autorisé");
  }

  // 1. Récupération directe de tous les utilisateurs de production (sans boucle de seed parasite)
  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" }
  });

  // 2. Récupération directe des membres réels de l'équipe avec leurs traductions
  const members = await db.member.findMany({
    include: {
      translations: true
    },
    orderBy: { order: "asc" }
  });

  return { users, members };
}

export async function createUserAccount(data: {
  name: string;
  email: string;
  role: "SUPERADMIN" | "ADMIN" | "EDITOR" | "USER";
  status: "PENDING" | "APPROVED" | "REJECTED";
  password?: string;
}) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    throw new Error("Accès non autorisé");
  }
  await assertCanManage(session.user.role, { role: data.role });

  const exists = await db.user.findUnique({ where: { email: data.email } });
  if (exists) {
    throw new Error("Cette adresse e-mail est déjà utilisée.");
  }

  if (!data.password || data.password.length < 8) {
    throw new Error("Choisissez un mot de passe d'au moins 8 caractères.");
  }
  const hashedPassword = await bcrypt.hash(data.password, 12);

  await db.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: data.role as Role,
      status: data.status as AccountStatus,
    }
  });

  revalidatePath("/admin/users");
  return { success: true };
}

export async function updateUserAccount(userId: string, data: {
  name: string;
  email: string;
  role: "SUPERADMIN" | "ADMIN" | "EDITOR" | "USER";
  status: "PENDING" | "APPROVED" | "REJECTED";
}) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    throw new Error("Accès non autorisé");
  }
  await assertCanManage(session.user.role, { userId, role: data.role });

  const before = await db.user.findUnique({ where: { id: userId }, select: { status: true } });
  const user = await db.user.update({
    where: { id: userId },
    data: {
      name: data.name,
      email: data.email,
      role: data.role as Role,
      status: data.status as AccountStatus,
    }
  });
  const emailSent = await notifyStatusChange(before?.status, user);

  revalidatePath("/admin/users");
  return { success: true, emailSent };
}

export async function updateUserRole(userId: string, role: "SUPERADMIN" | "ADMIN" | "EDITOR" | "USER") {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    throw new Error("Accès non autorisé");
  }
  await assertCanManage(session.user.role, { userId, role });

  await db.user.update({
    where: { id: userId },
    data: { role: role as Role }
  });

  revalidatePath("/admin/users");
  return { success: true };
}

export async function updateUserStatus(userId: string, status: "PENDING" | "APPROVED" | "REJECTED") {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    throw new Error("Accès non autorisé");
  }
  await assertCanManage(session.user.role, { userId });

  const before = await db.user.findUnique({ where: { id: userId }, select: { status: true } });
  const user = await db.user.update({
    where: { id: userId },
    data: { status: status as AccountStatus }
  });
  const emailSent = await notifyStatusChange(before?.status, user);

  revalidatePath("/admin/users");
  return { success: true, emailSent };
}

export async function deleteUserAccount(userId: string) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    throw new Error("Accès non autorisé");
  }
  await assertCanManage(session.user.role, { userId });

  if (session.user.id === userId) {
    throw new Error("Vous ne pouvez pas supprimer votre propre compte");
  }

  await db.user.delete({
    where: { id: userId }
  });

  revalidatePath("/admin/users");
  return { success: true };
}

export async function uploadTeamMemberImage(formData: FormData): Promise<{ url?: string; error?: string }> {
  try {
    await requireRole(ADMIN_ROLES);
    const file = await readUpload(formData.get("file"), ["image"]);
    const url = await uploadFile(file.buffer, file.fileName, file.mimeType, "team");
    return { url };
  } catch (error: unknown) {
    return { error: error instanceof Error ? error.message : "Erreur inconnue" };
  }
}

export async function createTeamMember(data: {
  name: string;
  email?: string;
  imageUrl?: string;
  order: number;
  slug: string;
  userId?: string;
  titleFr: string;
  titleEn: string;
  titleSw: string;
  bioFr: string;
  bioEn: string;
  bioSw: string;
  educationFr?: string;
  educationEn?: string;
  educationSw?: string;
  expertiseFr?: string;
  expertiseEn?: string;
  expertiseSw?: string;
  facebook?: string;
  linkedin?: string;
  twitter?: string;
  whatsapp?: string;
  youtube?: string;
  website?: string;
  tiktok?: string;
}) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    throw new Error("Accès non autorisé");
  }

  await db.member.create({
    data: {
      name: data.name,
      email: data.email || null,
      image: data.imageUrl || null,
      order: data.order,
      slug: data.slug,
      facebook: data.facebook || null,
      linkedin: data.linkedin || null,
      twitter: data.twitter || null,
      whatsapp: data.whatsapp || null,
      youtube: data.youtube || null,
      website: data.website || null,
      tiktok: data.tiktok || null,
      translations: {
        createMany: {
          data: [
            { language: "fr", role: data.titleFr, bio: data.bioFr, education: data.educationFr || null, expertise: data.expertiseFr || null },
            { language: "en", role: data.titleEn, bio: data.bioEn, education: data.educationEn || null, expertise: data.expertiseEn || null },
            { language: "sw", role: data.titleSw, bio: data.bioSw, education: data.educationSw || null, expertise: data.expertiseSw || null }
          ]
        }
      }
    }
  });

  revalidatePath("/admin/users");
  return { success: true };
}

export async function updateTeamMember(id: string, data: {
  name: string;
  email?: string;
  imageUrl?: string;
  order: number;
  slug: string;
  userId?: string;
  titleFr: string;
  titleEn: string;
  titleSw: string;
  bioFr: string;
  bioEn: string;
  bioSw: string;
  educationFr?: string;
  educationEn?: string;
  educationSw?: string;
  expertiseFr?: string;
  expertiseEn?: string;
  expertiseSw?: string;
  facebook?: string;
  linkedin?: string;
  twitter?: string;
  whatsapp?: string;
  youtube?: string;
  website?: string;
  tiktok?: string;
}) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    throw new Error("Accès non autorisé");
  }

  await db.member.update({
    where: { id },
    data: {
      name: data.name,
      email: data.email || null,
      image: data.imageUrl || null,
      order: data.order,
      slug: data.slug,
      facebook: data.facebook || null,
      linkedin: data.linkedin || null,
      twitter: data.twitter || null,
      whatsapp: data.whatsapp || null,
      youtube: data.youtube || null,
      website: data.website || null,
      tiktok: data.tiktok || null,
    }
  });

  const translations = [
    { language: "fr", role: data.titleFr, bio: data.bioFr, education: data.educationFr || null, expertise: data.expertiseFr || null },
    { language: "en", role: data.titleEn, bio: data.bioEn, education: data.educationEn || null, expertise: data.expertiseEn || null },
    { language: "sw", role: data.titleSw, bio: data.bioSw, education: data.educationSw || null, expertise: data.expertiseSw || null }
  ];

  for (const tr of translations) {
    await db.memberTranslation.upsert({
      where: {
        memberId_language: {
          memberId: id,
          language: tr.language
        }
      },
      update: {
        role: tr.role,
        bio: tr.bio,
        education: tr.education,
        expertise: tr.expertise,
      },
      create: {
        memberId: id,
        language: tr.language,
        role: tr.role,
        bio: tr.bio,
        education: tr.education,
        expertise: tr.expertise,
      }
    });
  }

  revalidatePath("/admin/users");
  return { success: true };
}

export async function deleteTeamMember(id: string) {
  const session = await auth();
  if (!session?.user || !ALLOWED_ROLES.includes(session.user.role)) {
    throw new Error("Accès non autorisé");
  }

  await db.member.delete({
    where: { id }
  });

  revalidatePath("/admin/users");
  return { success: true };
}