import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LazyMotion, domMax } from "framer-motion";

const { createArticleAction, updateArticleAction } = vi.hoisted(() => ({
  createArticleAction: vi.fn(),
  updateArticleAction: vi.fn(),
}));
vi.mock("@/app/[locale]/(dashboard)/admin/publications/actions", () => ({
  createArticleAction,
  updateArticleAction,
  deleteArticleAction: vi.fn(),
  uploadPublicationMedia: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

import PublicationsClient from "@/app/[locale]/(dashboard)/admin/publications/PublicationsClient";

const article = (sw: { title: string; excerpt: string; content: string }) => ({
  id: "a1",
  title: "Titre",
  type: "RESEARCH" as const,
  category: "Droit",
  shortDescription: "Accroche",
  content: "Texte",
  status: "PUBLISHED" as const,
  createdAt: "2026-12-01T00:00:00.000Z",
  publishedAt: null,
  texts: {
    fr: { title: "Titre", excerpt: "Accroche", content: "Texte" },
    en: { title: "Title", excerpt: "Summary", content: "Text" },
    sw,
  },
});

const ouvrir = (item: ReturnType<typeof article>) => {
  render(
    <LazyMotion features={domMax}>
      <PublicationsClient locale="en" initialData={[item]} userRole="ADMIN" />
    </LazyMotion>
  );
  fireEvent.click(screen.getByTitle("Modifier"));
};
const etape = (nom: RegExp) => fireEvent.click(screen.getAllByRole("button", { name: nom })[0]);

describe("formulaire des publications en trois langues", () => {
  beforeAll(() => {
    Element.prototype.scrollTo = vi.fn() as never;
  });
  beforeEach(() => {
    vi.clearAllMocks();
    updateArticleAction.mockResolvedValue({ success: true, id: "a1" });
  });

  it("refuse de publier et ouvre la langue incomplète", async () => {
    ouvrir(article({ title: "", excerpt: "", content: "" }));
    etape(/Fichiers et diffusion/);
    fireEvent.click(await screen.findByRole("button", { name: "Publier" }));
    expect(updateArticleAction).not.toHaveBeenCalled();
    expect(await screen.findByText(/Traductions à compléter avant de publier : Kiswahili/)).toBeTruthy();
    expect(await screen.findByLabelText(/Titre de la publication \(Kiswahili\)/)).toBeTruthy();
  });

  it("envoie chaque langue à sa place, même depuis l'administration en anglais", async () => {
    ouvrir(article({ title: "Kichwa", excerpt: "Muhtasari", content: "Maandishi" }));
    fireEvent.click(await screen.findByRole("button", { name: /^English/ }));
    fireEvent.change(await screen.findByLabelText(/Titre de la publication \(English\)/), { target: { value: "New title" } });
    etape(/Fichiers et diffusion/);
    fireEvent.click(await screen.findByRole("button", { name: "Publier" }));
    await waitFor(() => expect(updateArticleAction).toHaveBeenCalled());
    const [id, envoi] = updateArticleAction.mock.calls[0];
    expect(id).toBe("a1");
    expect(envoi).toMatchObject({
      title: "Titre",
      content: "Texte",
      translations: { en: { title: "New title", content: "Text" }, sw: { title: "Kichwa", content: "Maandishi" } },
    });
  });
});
