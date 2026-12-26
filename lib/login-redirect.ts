/**
 * Page où aller après la connexion. `callbackUrl` vient de l'adresse, donc de
 * n'importe qui : seuls le tableau de bord et la page du mot de passe sont acceptés.
 */
export function loginRedirect(callbackUrl: unknown, locale: string): string {
  return typeof callbackUrl === "string" && /^\/(fr|en|sw)\/(admin(\/[\w-]+)*|security)\/?$/.test(callbackUrl)
    ? callbackUrl
    : `/${locale}/admin`;
}
