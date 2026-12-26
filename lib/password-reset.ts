import { createHmac, timingSafeEqual } from "crypto";
import { sessionSecret } from "@/lib/session-secret";

/**
 * Lien « mot de passe oublié » sans rien stocker en base.
 *
 * Le jeton contient l'identifiant et l'heure de fin, signés avec la clé des
 * sessions. Le hash du mot de passe actuel entre dans la
 * signature : dès que le mot de passe change, tous les anciens liens meurent.
 */
export const RESET_MINUTES = 30;

function sign(payload: string, passwordHash: string): Buffer {
  return createHmac("sha256", sessionSecret()).update(`reset-password\n${payload}\n${passwordHash}`).digest();
}

export function createResetToken(user: { id: string; password: string }, now = Date.now()): string {
  const payload = Buffer.from(JSON.stringify([user.id, now + RESET_MINUTES * 60_000])).toString("base64url");
  return `${payload}.${sign(payload, user.password).toString("base64url")}`;
}

/** Compte visé par un jeton encore dans les temps. La signature reste à vérifier. */
export function readResetToken(token: unknown, now = Date.now()): string | null {
  if (typeof token !== "string" || token.length > 500) return null;
  try {
    const [id, expires] = JSON.parse(Buffer.from(token.split(".")[0], "base64url").toString());
    return typeof id === "string" && typeof expires === "number" && expires > now ? id : null;
  } catch {
    return null;
  }
}

export function verifyResetToken(token: string, passwordHash: string): boolean {
  const [payload, signature, ...rest] = token.split(".");
  if (!payload || !signature || rest.length) return false;
  const given = Buffer.from(signature, "base64url");
  const expected = sign(payload, passwordHash);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
