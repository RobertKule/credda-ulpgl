import { describe, it, expect, vi } from 'vitest';
vi.mock('@/lib/db', () => ({ db: {} }));
import { buildSeries, getDashboardData } from '@/app/[locale]/(dashboard)/admin/dashboard-data';

describe('Chiffres du tableau de bord', () => {
  it('compte par mois, y compris autour du changement d\'année', () => {
    const s = buildSeries(new Date('2026-02-15T12:00:00Z'), {
      publications: [new Date('2025-12-31T23:59:00Z'), new Date('2026-01-01T00:00:00Z'), new Date('2026-01-20T00:00:00Z'), new Date('2025-02-01T00:00:00Z')],
      cases: [], media: [], messages: [],
    });
    expect(s).toHaveLength(12);
    expect(s[0].month).toBe('2025-03');
    expect(s.map((p) => p.publications)).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 0]);
  });

  it('signale une base muette au lieu d\'inventer des chiffres', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const d = await getDashboardData('SUPERADMIN', 'fr');
    expect(d.failed).toBe(true);
    expect(d.totals).toEqual({ publications: 0, openCases: 0, members: 0, media: 0 });
  });
});
