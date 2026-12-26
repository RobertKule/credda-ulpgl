import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const findUnique = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db", () => ({ db: { user: { findUnique } } }));

import { authOptions } from "@/lib/auth";
import { loginRedirect } from "@/lib/login-redirect";

type Authorize = (c: Record<string, string>, req: { headers: Record<string, string> }) => Promise<unknown>;
const authorize = (authOptions.providers[0] as unknown as { options: { authorize: Authorize } }).options.authorize;
const from = (ip: string) => ({ headers: { "x-forwarded-for": ip } });
const user = (status: string) => ({ id: "1", email: "a@b.cd", name: "A", role: "USER", image: null, status, password: bcrypt.hashSync("bon", 4) });

describe("connexion", () => {
  beforeEach(() => findUnique.mockReset());

  it("ne révèle l'état du compte qu'avec le bon mot de passe", async () => {
    findUnique.mockResolvedValue(user("PENDING"));
    await expect(authorize({ email: "p@b.cd", password: "faux" }, from("1"))).rejects.toThrow("INVALID");
    await expect(authorize({ email: "p@b.cd", password: "bon" }, from("1"))).rejects.toThrow("PENDING");
    findUnique.mockResolvedValue(user("REJECTED"));
    await expect(authorize({ email: "p@b.cd", password: "bon" }, from("1"))).rejects.toThrow("REJECTED");
  });

  it("laisse entrer un compte validé", async () => {
    findUnique.mockResolvedValue(user("APPROVED"));
    await expect(authorize({ email: "ok@b.cd", password: "bon" }, from("1"))).resolves.toMatchObject({ id: "1", role: "USER" });
  });

  it("freine un attaquant sans bloquer la vraie personne", async () => {
    findUnique.mockResolvedValue(user("APPROVED"));
    for (let i = 0; i < 5; i++) await expect(authorize({ email: "v@b.cd", password: "faux" }, from("9"))).rejects.toThrow("INVALID");
    await expect(authorize({ email: "V@b.cd", password: "bon" }, from("9"))).rejects.toThrow("RATE_LIMIT");
    await expect(authorize({ email: "v@b.cd", password: "bon" }, from("2"))).resolves.toBeTruthy();
  });
});

describe("page après la connexion", () => {
  it("accepte une page du tableau de bord", () => {
    expect(loginRedirect("/sw/admin/articles", "fr")).toBe("/sw/admin/articles");
  });
  it.each(["https://mal.example", "//mal.example/fr/admin", "/fr/admin/../..//mal.example", "/fr/admin\\mal", "/fr/contact", undefined, ["/fr/admin"]])(
    "refuse %s",
    (url) => expect(loginRedirect(url, "fr")).toBe("/fr/admin")
  );
});
