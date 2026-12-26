import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  session: vi.fn(),
  user: { findUnique: vi.fn(), update: vi.fn() },
}));
vi.mock("@/lib/db", () => ({ db: { user: h.user } }));
vi.mock("@/lib/auth", () => ({ auth: h.session }));

import { PATCH } from "@/app/api/user/security/route";
import { loginRedirect } from "@/lib/login-redirect";

let n = 0;
const hash = bcrypt.hashSync("ancien-mdp", 4);
const send = async (currentPassword: string, newPassword = "nouveau-mdp") => {
  const res = await PATCH(new Request("http://x", { method: "PATCH", body: JSON.stringify({ currentPassword, newPassword }) }));
  return [res.status, (await res.json()).code];
};

beforeEach(() => {
  h.session.mockResolvedValue({ user: { id: `u${++n}` } });
  h.user.findUnique.mockResolvedValue({ password: hash });
  h.user.update.mockReset();
});

describe("changer son mot de passe", () => {
  it("enregistre le nouveau, haché, pour la personne connectée", async () => {
    expect(await send("ancien-mdp")).toEqual([200, "ok"]);
    const { where, data } = h.user.update.mock.calls[0][0];
    expect(where).toEqual({ id: `u${n}` });
    expect(bcrypt.compareSync("nouveau-mdp", data.password)).toBe(true);
  });
  it("dit ce qui ne va pas, sans rien changer", async () => {
    expect(await send("faux")).toEqual([400, "wrong"]);
    expect(await send("ancien-mdp", "court")).toEqual([400, "password"]);
    h.session.mockResolvedValue(null);
    expect(await send("ancien-mdp")).toEqual([401, "session"]);
    expect(h.user.update).not.toHaveBeenCalled();
  });
  it("s'arrête après cinq erreurs, même avec le bon mot de passe ensuite", async () => {
    for (let i = 0; i < 5; i++) expect(await send("faux")).toEqual([400, "wrong"]);
    expect(await send("ancien-mdp")).toEqual([429, "limited"]);
    expect(h.user.update).not.toHaveBeenCalled();
  });
});

it("revient à la page du mot de passe après la connexion, et nulle part ailleurs", () => {
  expect(loginRedirect("/sw/security", "sw")).toBe("/sw/security");
  expect(loginRedirect("//pirate.com/security", "fr")).toBe("/fr/admin");
  expect(loginRedirect("/fr/security/../../x", "fr")).toBe("/fr/admin");
});
