"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";
import { createResetToken, readResetToken, verifyResetToken } from "@/lib/password-reset";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getSiteUrl } from "@/lib/site-url";
import { sendPasswordResetLink } from "@/services/mail-service";

export type PasswordResult = { ok: true } | { ok: false; code: "limited" | "invalid" | "expired" | "unknown" | "rejected" | "mail" | "server" };

const requestSchema = z.object({ email: z.string().trim().email().max(200), locale: z.enum(["fr", "en", "sw"]) });
const resetSchema = z.object({ token: z.string().max(500), password: z.string().min(8).max(200) });

/**
 * Envoie le lien et dit franchement ce qui s'est passé : adresse sans compte,
 * ou e-mail qui n'est pas parti. Les limites ci-dessous empêchent de s'en
 * servir pour essayer des adresses en série.
 */
export async function requestPasswordReset(raw: unknown): Promise<PasswordResult> {
  const parsed = requestSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: "invalid" };
  const { email, locale } = parsed.data;

  const perIp = await rateLimit(`reset:${clientIp(await headers())}`, 5);
  const perAccount = await rateLimit(`reset:${email.toLowerCase()}`, 3);
  if (!perIp.success || !perAccount.success) return { ok: false, code: "limited" };

  try {
    const user = await db.user.findUnique({ where: { email }, select: { id: true, name: true, password: true, status: true } });
    if (!user) return { ok: false, code: "unknown" };
    if (user.status === "REJECTED") return { ok: false, code: "rejected" };
    // L'adresse du lien vient de la configuration, jamais de la requête : elle ne peut pas être détournée.
    const link = `${getSiteUrl()}/${locale}/reset-password?token=${createResetToken(user)}`;
    const mail = await sendPasswordResetLink(email, user.name, link, locale);
    if (!mail.success) return { ok: false, code: "mail" };
    return { ok: true };
  } catch (err) {
    logger.error({ err }, "Demande de nouveau mot de passe impossible");
    return { ok: false, code: "server" };
  }
}

/** Le lien est-il encore bon ? Sert à prévenir avant de faire choisir un mot de passe. */
export async function isResetLinkValid(token: unknown): Promise<boolean> {
  const id = readResetToken(token);
  if (!id) return false;
  const user = await db.user.findUnique({ where: { id }, select: { password: true } }).catch(() => null);
  return !!user && verifyResetToken(token as string, user.password);
}

export async function resetPassword(raw: unknown): Promise<PasswordResult> {
  const parsed = resetSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, code: "invalid" };
  const { token, password } = parsed.data;

  if (!(await rateLimit(`reset-save:${clientIp(await headers())}`, 10)).success) return { ok: false, code: "limited" };

  try {
    const id = readResetToken(token);
    const user = id ? await db.user.findUnique({ where: { id }, select: { password: true } }) : null;
    if (!id || !user || !verifyResetToken(token, user.password)) return { ok: false, code: "expired" };

    // L'ancien hash dans la condition : deux envois du même lien ne passent pas tous les deux.
    const { count } = await db.user.updateMany({
      where: { id, password: user.password },
      data: { password: await bcrypt.hash(password, 12) },
    });
    return count === 1 ? { ok: true } : { ok: false, code: "expired" };
  } catch (err) {
    logger.error({ err }, "Changement de mot de passe impossible");
    return { ok: false, code: "server" };
  }
}
