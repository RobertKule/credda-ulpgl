import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => {
  process.env.NEXTAUTH_SECRET = "secret-de-test";
  process.env.NEXT_PUBLIC_SITE_URL = "https://credda.test";
  return {
    ip: { n: 0 },
    user: { findUnique: vi.fn(), updateMany: vi.fn(), create: vi.fn() },
    reset: vi.fn(async (..._a: unknown[]) => ({ success: true })),
    alert: vi.fn(async (..._a: unknown[]) => ({ success: true })),
    exists: vi.fn(async (..._a: unknown[]) => ({ success: true })),
  };
});
vi.mock("@/lib/db", () => ({ db: { user: h.user } }));
vi.mock("@/services/mail-service", () => ({ sendPasswordResetLink: h.reset, sendNewRequestAlert: h.alert, sendExistingAccountNotice: h.exists }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": `10.0.0.${h.ip.n}` }) }));
vi.mock("next/server", async (load) => ({ ...(await load<typeof import("next/server")>()), after: (f: () => unknown) => f() }));

import { POST as register } from "@/app/api/auth/register/route";
import { createResetToken, readResetToken, verifyResetToken } from "@/lib/password-reset";
import { isResetLinkValid, requestPasswordReset, resetPassword } from "@/services/password-actions";

const user = { id: "u1", name: "Aline", status: "APPROVED", password: bcrypt.hashSync("ancien", 4) };

beforeEach(() => {
  h.ip.n++;
  for (const f of [...Object.values(h.user), h.reset, h.alert, h.exists]) f.mockClear();
  h.user.findUnique.mockResolvedValue(user);
  h.user.updateMany.mockResolvedValue({ count: 1 });
});

describe("jeton du lien", () => {
  it("expire après 30 minutes", () => {
    const token = createResetToken(user, 0);
    expect(readResetToken(token, 29 * 60_000)).toBe("u1");
    expect(readResetToken(token, 31 * 60_000)).toBeNull();
  });
  it("ne marche plus une fois le mot de passe changé", () => {
    const token = createResetToken(user);
    expect(verifyResetToken(token, user.password)).toBe(true);
    expect(verifyResetToken(token, "autre-hash")).toBe(false);
  });
  it("refuse un contenu modifié", () => {
    const signature = createResetToken(user).split(".")[1];
    const forged = Buffer.from(JSON.stringify(["admin", Date.now() + 1e6])).toString("base64url");
    expect(verifyResetToken(`${forged}.${signature}`, user.password)).toBe(false);
  });
  it.each([undefined, "", "abc", "a.b.c", ["x"], "x".repeat(600)])("refuse %s", async (t) => expect(await isResetLinkValid(t)).toBe(false));
});

describe("demande du lien", () => {
  it("envoie un lien valable vers le site configuré", async () => {
    expect(await requestPasswordReset({ email: "a1@b.cd", locale: "sw" })).toEqual({ ok: true });
    const link = new URL(h.reset.mock.calls[0][2] as string);
    expect(link.origin + link.pathname).toBe("https://credda.test/sw/reset-password");
    expect(await isResetLinkValid(link.searchParams.get("token"))).toBe(true);
  });
  it("dit quand l'adresse n'a pas de compte, et n'envoie rien", async () => {
    h.user.findUnique.mockResolvedValue(null);
    expect(await requestPasswordReset({ email: "a2@b.cd", locale: "fr" })).toEqual({ ok: false, code: "unknown" });
    expect(h.reset).not.toHaveBeenCalled();
  });
  it("dit quand l'e-mail n'est pas parti", async () => {
    h.reset.mockResolvedValueOnce({ success: false });
    expect(await requestPasswordReset({ email: "a4@b.cd", locale: "fr" })).toEqual({ ok: false, code: "mail" });
  });
  it("marche aussi quand la clé s'appelle AUTH_SECRET", async () => {
    vi.stubEnv("NEXTAUTH_SECRET", "");
    vi.stubEnv("AUTH_SECRET", "autre-nom");
    expect(await requestPasswordReset({ email: "a5@b.cd", locale: "fr" })).toEqual({ ok: true });
    vi.stubEnv("AUTH_SECRET", "");
    expect(await requestPasswordReset({ email: "a6@b.cd", locale: "fr" })).toEqual({ ok: false, code: "server" });
    vi.unstubAllEnvs();
  });
  it("s'arrête à 3 e-mails par adresse", async () => {
    for (let i = 0; i < 3; i++) await requestPasswordReset({ email: "a3@b.cd", locale: "fr" });
    expect(await requestPasswordReset({ email: "A3@b.cd", locale: "fr" })).toEqual({ ok: false, code: "limited" });
    expect(h.reset).toHaveBeenCalledTimes(3);
  });
});

describe("nouveau mot de passe", () => {
  it("l'enregistre haché, à condition que l'ancien n'ait pas bougé", async () => {
    expect(await resetPassword({ token: createResetToken(user), password: "nouveau-mdp" })).toEqual({ ok: true });
    const { where, data } = h.user.updateMany.mock.calls[0][0];
    expect(where).toEqual({ id: "u1", password: user.password });
    expect(bcrypt.compareSync("nouveau-mdp", data.password)).toBe(true);
  });
  it("refuse un lien déjà utilisé ou un mot de passe trop court", async () => {
    const token = createResetToken(user);
    expect(await resetPassword({ token, password: "court" })).toEqual({ ok: false, code: "invalid" });
    h.user.findUnique.mockResolvedValue({ ...user, password: "change" });
    expect(await resetPassword({ token, password: "nouveau-mdp" })).toEqual({ ok: false, code: "expired" });
    expect(h.user.updateMany).not.toHaveBeenCalled();
  });
});

describe("demande d'accès", () => {
  const send = (extra = {}) =>
    register(new Request("http://x", {
      method: "POST",
      headers: { "x-forwarded-for": `10.1.0.${h.ip.n}` },
      body: JSON.stringify({ name: "Aline M", email: "n@b.cd", password: "motdepasse", bio: "Publier", requestedRole: "student", organization: "", website: "", ...extra }),
    }));

  it("crée un compte en attente, sans droit particulier", async () => {
    h.user.findUnique.mockResolvedValue(null);
    expect((await send({ role: "SUPERADMIN", status: "APPROVED" })).status).toBe(201);
    expect(h.user.create.mock.calls[0][0].data).toMatchObject({ role: "USER", status: "PENDING", requestedRole: "student" });
    expect(h.alert).toHaveBeenCalled();
  });
  it("répond pareil pour une adresse connue, et prévient seulement son propriétaire", async () => {
    expect((await send()).status).toBe(201);
    expect(h.user.create).not.toHaveBeenCalled();
    expect(h.exists).toHaveBeenCalledWith("n@b.cd", "Aline");
  });
  it("ignore les robots et refuse un profil inconnu", async () => {
    expect((await send({ website: "http://spam" })).status).toBe(201);
    expect((await send({ requestedRole: "admin" })).status).toBe(400);
    expect(h.user.create).not.toHaveBeenCalled();
  });
});
