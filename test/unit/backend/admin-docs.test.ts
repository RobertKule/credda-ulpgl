import { describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth", () => ({ auth: session }));

import { GET } from "@/app/api/admin/docs-image/[file]/route";
import { getGuide, getProjectDocs } from "@/lib/admin-docs";

const image = async (file: string) => (await GET(new Request("http://x"), { params: Promise.resolve({ file }) })).status;

describe("guide et documentation", () => {
  it("montre à chacun les chapitres de son rôle", async () => {
    expect((await getGuide("USER")).map((s) => s.id)).toEqual(["demarrer", "profil"]);
    expect((await getGuide("EDITOR")).map((s) => s.id)).not.toContain("messages");
    expect((await getGuide("SUPERADMIN")).map((s) => s.id)).toContain("comptes");
  });
  it("chaque image citée existe", async () => {
    session.mockResolvedValue({ user: { id: "1" } });
    const bodies = [...(await getGuide("SUPERADMIN")), ...(await getProjectDocs())].map((s) => s.body).join("\n");
    const files = [...bodies.matchAll(/captures\/([a-z-]+\.jpg)/g)].map((m) => m[1]);
    expect(files.length).toBeGreaterThan(10);
    for (const f of files) expect(await image(f), f).toBe(200);
  });
  it("refuse sans connexion, et tout ce qui n'est pas un nom de capture", async () => {
    session.mockResolvedValue(null);
    expect(await image("profil.jpg")).toBe(401);
    session.mockResolvedValue({ user: { id: "1" } });
    expect(await image("../../.env.example")).toBe(404);
  });
});
