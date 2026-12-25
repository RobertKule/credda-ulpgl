import { describe, it, expect, vi, beforeEach } from 'vitest';

const { update, findMany } = vi.hoisted(() => ({ update: vi.fn(), findMany: vi.fn() }));
vi.mock('@/lib/db', () => ({ db: { galleryImage: { update }, galleryImageTranslation: { findMany } } }));
vi.mock('@/lib/authz', () => ({ requireRole: vi.fn(), EDITOR_ROLES: [] }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

import { updateGalleryImage } from '@/services/gallery-actions';

const input = {
  id: 'm1',
  src: 'https://exemple.org/a.jpg',
  category: 'Terrain',
  translations: ['fr', 'en', 'sw'].map((language) => ({ language, title: 'Nouveau titre', description: '' })),
};

describe('Modification d\'un média', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    update.mockResolvedValue({ id: 'm1' });
  });

  it('garde une vraie traduction, met à jour les simples copies et ne touche pas à la mise en avant', async () => {
    findMany.mockResolvedValue([
      { language: 'fr', title: 'Ancien titre', description: null },
      { language: 'en', title: 'Old title', description: null },
      { language: 'sw', title: 'Ancien titre', description: '' },
    ]);
    await updateGalleryImage(input);
    const { data } = update.mock.calls[0][0];
    expect(data.translations.upsert.map((u: { create: { language: string } }) => u.create.language)).toEqual(['fr', 'sw']);
    expect(data.featured).toBeUndefined();
  });
});
