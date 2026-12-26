import { describe, it, expect, vi } from 'vitest';

const { articles, members } = vi.hoisted(() => ({ articles: vi.fn(), members: vi.fn() }));
vi.mock('@/lib/db', () => ({ db: { article: { findMany: articles }, member: { findMany: members } } }));
vi.mock('@/lib/site-url', () => ({ getRequestSiteUrl: async () => 'https://exemple.org' }));

import sitemap from '@/app/sitemap';

describe('Plan du site', () => {
  it('liste les publications publiées et les membres dans les trois langues', async () => {
    articles.mockResolvedValue([{ slug: 'droit-foret', updatedAt: new Date('2026-01-01') }]);
    members.mockResolvedValue([{ slug: 'membre' }]);
    const urls = (await sitemap()).map((e) => e.url);
    expect(articles.mock.calls[0][0].where).toEqual({ translations: { some: { status: 'PUBLISHED' } } });
    for (const l of ['fr', 'en', 'sw']) {
      expect(urls).toContain(`https://exemple.org/${l}/publications/droit-foret`);
      expect(urls).toContain(`https://exemple.org/${l}/team/membre`);
      expect(urls).toContain(`https://exemple.org/${l}/media-center`);
    }
    expect(urls.some((u) => /\/(events|gallery|research)$/.test(u))).toBe(false);
  });

  it('garde les pages fixes si la base ne répond pas', async () => {
    articles.mockRejectedValue(new Error('x'));
    members.mockRejectedValue(new Error('x'));
    expect(await sitemap()).toHaveLength(30);
  });
});
