/**
 * Page où aller après la connexion. `callbackUrl` vient de l'adresse, donc de
 * n'importe qui : seule une page du tableau de bord de ce site est acceptée.
 */
export function loginRedirect(callbackUrl: unknown, locale: string): string {
  return typeof callbackUrl === "string" && /^\/(fr|en|sw)\/admin(\/[\w-]+)*\/?$/.test(callbackUrl)
    ? callbackUrl
    : `/${locale}/admin`;
}
