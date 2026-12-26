import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { rateLimit, resetRateLimit } from "@/lib/rate-limit";

export type PasswordChange = "ok" | "wrong" | "limited" | "missing";

/**
 * Change le mot de passe d'une personne connectée, après contrôle de l'actuel.
 * Cinq essais par quart d'heure : une session laissée ouverte ne doit pas servir
 * à deviner le mot de passe.
 */
export async function changePassword(userId: string, current: string, next: string): Promise<PasswordChange> {
  const key = `password-change:${userId}`;
  if (!(await rateLimit(key)).success) return "limited";

  const user = await db.user.findUnique({ where: { id: userId }, select: { password: true } });
  if (!user) return "missing";
  if (!(await bcrypt.compare(current, user.password))) return "wrong";

  await db.user.update({ where: { id: userId }, data: { password: await bcrypt.hash(next, 12) } });
  resetRateLimit(key);
  return "ok";
}
