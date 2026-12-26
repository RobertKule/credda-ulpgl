import type { Session } from "next-auth";
import { auth } from "@/lib/auth";

type AppRole = Session["user"]["role"];

/** Gestion des comptes, de l'équipe et des messages reçus. */
export const ADMIN_ROLES: readonly AppRole[] = ["ADMIN", "SUPERADMIN"];
/** Gestion des contenus : publications, galerie, annonces, événements. */
export const EDITOR_ROLES: readonly AppRole[] = ["EDITOR", "ADMIN", "SUPERADMIN"];

export const UNAUTHORIZED = "Accès non autorisé";

export function hasRole(session: Session | null, roles: readonly AppRole[]): session is Session {
  return !!session?.user && roles.includes(session.user.role);
}

/**
 * À appeler en tête de CHAQUE action serveur d'administration : une action est
 * une adresse publique, protéger la page qui l'utilise ne suffit pas.
 */
export async function requireRole(roles: readonly AppRole[]): Promise<Session> {
  const session = await auth();
  if (!hasRole(session, roles)) throw new Error(UNAUTHORIZED);
  return session;
}

/** Session de la personne elle-même : chacun ne modifie que son propre compte. */
export async function requireSelf(userId: string): Promise<Session> {
  const session = await auth();
  if (!session?.user?.id || session.user.id !== userId) throw new Error(UNAUTHORIZED);
  return session;
}
