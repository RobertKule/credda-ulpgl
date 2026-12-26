import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  user: { findUnique: vi.fn(), update: vi.fn() },
  ok: vi.fn(async () => ({ success: true })),
  no: vi.fn(async () => ({ success: true })),
}));
vi.mock("@/lib/db", () => ({ db: { user: h.user } }));
vi.mock("@/lib/auth", () => ({ auth: async () => ({ user: { id: "chef", role: "SUPERADMIN" } }) }));
vi.mock("@/lib/storage", () => ({ uploadFile: vi.fn() }));
vi.mock("@/services/mail-service", () => ({ sendApprovalNotification: h.ok, sendRejectionNotification: h.no }));

import { updateUserStatus } from "@/app/[locale]/(dashboard)/admin/users/actions";

const change = (from: string, to: "PENDING" | "APPROVED" | "REJECTED") => {
  h.user.findUnique.mockResolvedValue({ status: from });
  h.user.update.mockResolvedValue({ email: "a@b.cd", name: "Aline", status: to });
  return updateUserStatus("u1", to);
};

describe("e-mail au changement d'état d'un compte", () => {
  beforeEach(() => { h.ok.mockClear(); h.no.mockClear(); });

  it("prévient quand la demande est acceptée ou refusée", async () => {
    expect((await change("PENDING", "APPROVED")).emailSent).toBe(true);
    expect(h.ok).toHaveBeenCalledWith("a@b.cd", "Aline");
    expect((await change("PENDING", "REJECTED")).emailSent).toBe(true);
    expect(h.no).toHaveBeenCalledTimes(1);
  });
  it("n'envoie rien pour une suspension ou un état inchangé", async () => {
    expect((await change("APPROVED", "REJECTED")).emailSent).toBeNull();
    expect((await change("APPROVED", "APPROVED")).emailSent).toBeNull();
    expect(h.ok).not.toHaveBeenCalled();
    expect(h.no).not.toHaveBeenCalled();
  });
  it("dit la vérité quand l'e-mail n'est pas parti", async () => {
    h.ok.mockResolvedValueOnce({ success: false });
    expect((await change("PENDING", "APPROVED")).emailSent).toBe(false);
  });
});
