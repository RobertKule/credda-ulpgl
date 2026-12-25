import { db } from "@/lib/db";

export const MONTHS = 12;
export type Metric = "publications" | "cases" | "media" | "messages";

export interface MonthPoint {
  /** Premier jour du mois, au format AAAA-MM. */
  month: string;
  publications: number;
  cases: number;
  media: number;
  messages: number;
}

export interface ActivityItem {
  id: string;
  kind: "publication" | "case" | "media" | "message";
  title: string;
  date: string;
}

export interface DashboardData {
  /** Vrai si la base n'a pas répondu : l'écran le dit, au lieu d'afficher des zéros. */
  failed: boolean;
  isAdmin: boolean;
  totals: { publications: number; openCases: number; members: number; media: number };
  series: MonthPoint[];
  casesByStatus: { key: string; count: number }[];
  casesByUrgency: { key: string; count: number }[];
  todo: { newCases: number; urgentCases: number; drafts: number; unread: number; pendingAccounts: number };
  activity: ActivityItem[];
}

const STATUSES = ["NEW", "IN_ANALYSIS", "MEETING_SCHEDULED", "IN_PROGRESS", "ACTION_ENGAGED", "RESOLVED", "CLOSED"];
const URGENCIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
const OPEN = ["NEW", "IN_ANALYSIS", "MEETING_SCHEDULED", "IN_PROGRESS", "ACTION_ENGAGED"] as const;

export const monthKey = (d: Date) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;

/** Les douze derniers mois, du plus ancien au mois en cours, zéros compris. */
export function buildSeries(now: Date, dates: Record<Metric, Date[]>): MonthPoint[] {
  const points = Array.from({ length: MONTHS }, (_, i): MonthPoint => ({
    month: monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (MONTHS - 1) + i, 1))),
    publications: 0,
    cases: 0,
    media: 0,
    messages: 0,
  }));
  const byMonth = new Map(points.map((p) => [p.month, p]));
  for (const metric of Object.keys(dates) as Metric[]) {
    for (const date of dates[metric]) {
      const point = byMonth.get(monthKey(date));
      if (point) point[metric] += 1;
    }
  }
  return points;
}

function empty(isAdmin: boolean, failed: boolean): DashboardData {
  return {
    failed,
    isAdmin,
    totals: { publications: 0, openCases: 0, members: 0, media: 0 },
    series: buildSeries(new Date(), { publications: [], cases: [], media: [], messages: [] }),
    casesByStatus: STATUSES.map((key) => ({ key, count: 0 })),
    casesByUrgency: URGENCIES.map((key) => ({ key, count: 0 })),
    todo: { newCases: 0, urgentCases: 0, drafts: 0, unread: 0, pendingAccounts: 0 },
    activity: [],
  };
}

/**
 * Chiffres réels uniquement. Les messages et les comptes ne sont lus que pour
 * les administrateurs, les dossiers et l'activité que pour l'équipe éditoriale.
 */
export async function getDashboardData(role: string, locale: string): Promise<DashboardData> {
  const isAdmin = role === "ADMIN" || role === "SUPERADMIN";
  const isStaff = isAdmin || role === "EDITOR";
  const now = new Date();
  const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (MONTHS - 1), 1));
  const recent = { where: { createdAt: { gte: since } }, select: { createdAt: true } } as const;

  try {
    const [publications, drafts, members, media, articleDates, mediaDates] = await Promise.all([
      db.article.count({ where: { published: true } }),
      isStaff ? db.article.count({ where: { published: false } }) : 0,
      db.member.count(),
      db.galleryImage.count(),
      db.article.findMany({
        where: { published: true, OR: [{ publishedAt: { gte: since } }, { publishedAt: null, createdAt: { gte: since } }] },
        select: { createdAt: true, publishedAt: true },
      }),
      db.galleryImage.findMany(recent),
    ]);

    const [caseDates, byStatus, byUrgency, lastArticles, lastCases, lastMedia] = isStaff
      ? await Promise.all([
          db.clinicalCase.findMany(recent),
          db.clinicalCase.groupBy({ by: ["status"], _count: true }),
          db.clinicalCase.groupBy({ by: ["urgency"], where: { status: { in: [...OPEN] } }, _count: true }),
          db.article.findMany({ orderBy: { createdAt: "desc" }, take: 6, select: { id: true, createdAt: true, translations: { select: { language: true, title: true } } } }),
          db.clinicalCase.findMany({ orderBy: { createdAt: "desc" }, take: 6, select: { id: true, createdAt: true, title: true } }),
          db.galleryImage.findMany({ orderBy: { createdAt: "desc" }, take: 6, select: { id: true, createdAt: true, translations: { select: { language: true, title: true } } } }),
        ])
      : [[], [], [], [], [], []];

    const [messageDates, unread, pendingAccounts, lastMessages] = isAdmin
      ? await Promise.all([
          db.contactMessage.findMany(recent),
          db.contactMessage.count({ where: { status: "UNREAD" } }),
          role === "SUPERADMIN" ? db.user.count({ where: { status: "PENDING" } }) : 0,
          db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 6, select: { id: true, createdAt: true, subject: true } }),
        ])
      : [[], 0, 0, []];

    const statusCount = new Map(byStatus.map((s) => [s.status as string, s._count as number]));
    const urgencyCount = new Map(byUrgency.map((u) => [u.urgency as string, u._count as number]));
    const title = (tr: { language: string; title: string | null }[]) =>
      (tr.find((t) => t.language === locale) ?? tr.find((t) => t.language === "fr") ?? tr[0])?.title || "—";

    const activity: ActivityItem[] = [
      ...lastArticles.map((a) => ({ id: a.id, kind: "publication" as const, title: title(a.translations), date: a.createdAt })),
      ...lastCases.map((c) => ({ id: c.id, kind: "case" as const, title: c.title, date: c.createdAt })),
      ...lastMedia.map((m) => ({ id: m.id, kind: "media" as const, title: title(m.translations), date: m.createdAt })),
      ...lastMessages.map((m) => ({ id: m.id, kind: "message" as const, title: m.subject, date: m.createdAt })),
    ]
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 8)
      .map((item) => ({ ...item, date: item.date.toISOString() }));

    return {
      failed: false,
      isAdmin,
      totals: {
        publications,
        openCases: OPEN.reduce((sum, key) => sum + (statusCount.get(key) ?? 0), 0),
        members,
        media,
      },
      series: buildSeries(now, {
        publications: articleDates.map((a) => a.publishedAt ?? a.createdAt),
        cases: caseDates.map((c) => c.createdAt),
        media: mediaDates.map((m) => m.createdAt),
        messages: messageDates.map((m) => m.createdAt),
      }),
      casesByStatus: STATUSES.map((key) => ({ key, count: statusCount.get(key) ?? 0 })),
      casesByUrgency: URGENCIES.map((key) => ({ key, count: urgencyCount.get(key) ?? 0 })),
      todo: {
        newCases: statusCount.get("NEW") ?? 0,
        urgentCases: (urgencyCount.get("HIGH") ?? 0) + (urgencyCount.get("CRITICAL") ?? 0),
        drafts,
        unread,
        pendingAccounts,
      },
      activity,
    };
  } catch (error) {
    console.error("[DASHBOARD]", error);
    return empty(isAdmin, true);
  }
}
