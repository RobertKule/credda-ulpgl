/**
 * Clé secrète des sessions. NextAuth l'accepte sous deux noms : le reste du
 * site doit faire pareil, sinon la connexion marche et les liens signés échouent.
 */
export function sessionSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;
  if (!secret) throw new Error("Clé des sessions absente (NEXTAUTH_SECRET ou AUTH_SECRET)");
  return secret;
}
