/** Profils proposés dans la demande d'accès. Indicatif : le rôle réel est donné par un administrateur. */
export const REQUESTED_ROLES = ["researcher", "student", "clinic", "partner", "other"] as const;
export type RequestedRole = (typeof REQUESTED_ROLES)[number];

/** Libellés de l'administration, en français comme le reste du tableau de bord. */
export const REQUESTED_ROLE_LABELS: Record<RequestedRole, string> = {
  researcher: "Chercheur ou enseignant",
  student: "Étudiant",
  clinic: "Clinique juridique",
  partner: "Organisation partenaire",
  other: "Autre",
};
