"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, Check, FileText, Image as ImageIcon, Mail, Scale } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ActivityItem, DashboardData, Metric } from "./dashboard-data";

// La bibliothèque de graphiques n'est chargée que sur cette page, après l'affichage.
const loading = () => <div className="h-[280px] animate-pulse rounded-xl bg-slate-100 dark:bg-zinc-800" />;
const MonthlyBars = dynamic(() => import("./DashboardCharts").then((m) => m.MonthlyBars), { ssr: false, loading });
const RankedBars = dynamic(() => import("./DashboardCharts").then((m) => m.RankedBars), { ssr: false, loading });

const KIND: Record<ActivityItem["kind"], { icon: typeof FileText; href: string }> = {
  publication: { icon: FileText, href: "/admin/publications" },
  case: { icon: Scale, href: "/admin/clinique" },
  media: { icon: ImageIcon, href: "/admin/gallery" },
  message: { icon: Mail, href: "/admin/messages" },
};

const CARD = "rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900";

export default function DashboardClient({ data, role, name, locale }: { data: DashboardData; role: string; name: string; locale: string }) {
  const t = useTranslations("AdminDashboard.home");
  const [metric, setMetric] = useState<Metric>("publications");
  const [months, setMonths] = useState<6 | 12>(12);

  const isStaff = data.isAdmin || role === "EDITOR";
  const to = (path: string) => `/${locale}${path}`;
  const metrics: Metric[] = data.isAdmin
    ? ["publications", "cases", "media", "messages"]
    : isStaff
      ? ["publications", "cases", "media"]
      : ["publications", "media"];

  const rows = useMemo(() => {
    const format = new Intl.DateTimeFormat(locale, { month: "short", year: "2-digit", timeZone: "UTC" });
    return data.series.slice(-months).map((p) => ({ label: format.format(new Date(`${p.month}-01T00:00:00Z`)), value: p[metric] }));
  }, [data.series, metric, months, locale]);
  const total = rows.reduce((sum, r) => sum + r.value, 0);

  const thisMonth = data.series[data.series.length - 1];
  const totalCases = data.casesByStatus.reduce((sum, r) => sum + r.count, 0);

  const kpis = [
    { key: "publications", value: data.totals.publications, added: thisMonth.publications, href: "/admin/publications", show: true },
    { key: "cases", value: data.totals.openCases, added: thisMonth.cases, href: "/admin/clinique", show: isStaff },
    { key: "media", value: data.totals.media, added: thisMonth.media, href: "/admin/gallery", show: isStaff },
    { key: "members", value: data.totals.members, added: null, href: "/admin/team", show: data.isAdmin },
  ].filter((k) => k.show);

  const todo = [
    { key: "urgentCases", count: data.todo.urgentCases, href: "/admin/clinique" },
    { key: "newCases", count: data.todo.newCases, href: "/admin/clinique" },
    { key: "unread", count: data.todo.unread, href: "/admin/messages" },
    { key: "pendingAccounts", count: data.todo.pendingAccounts, href: "/admin/users" },
    { key: "drafts", count: data.todo.drafts, href: "/admin/publications" },
  ].filter((item) => item.count > 0);

  return (
    <div className="space-y-6 [--chart-grid:#e2e8f0] [--chart-ink:#475569] [--chart-main:#166534] dark:[--chart-grid:#3f3f46] dark:[--chart-ink:#a1a1aa] dark:[--chart-main:#15803d]">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-slate-900 dark:text-white">
            {name ? t("greeting", { name }) : t("title")}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">{t("subtitle")}</p>
        </div>
        {isStaff && (
          <div className="flex flex-wrap gap-2">
            <Link href={to("/admin/clinique?action=new")} className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800">
              {t("quick_actions.new_case")}
            </Link>
            <Link href={to("/admin/publications?action=new")} className="inline-flex min-h-11 items-center rounded-xl bg-green-800 px-4 text-sm font-bold text-white transition-colors hover:bg-green-900">
              {t("quick_actions.new_publication")}
            </Link>
          </div>
        )}
      </header>

      {data.failed && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {t("failed")}
        </p>
      )}

      {/* Une seule bande de chiffres, séparés par des filets */}
      <dl className={cn(CARD, "grid grid-cols-2 overflow-hidden lg:flex")}>
        {kpis.map((k) => (
          <Link key={k.key} href={to(k.href)} className="group -ml-px -mt-px flex flex-1 flex-col border-l border-t border-slate-200 p-5 transition-colors hover:bg-slate-50 dark:border-zinc-800 dark:hover:bg-zinc-800/50 sm:p-6">
            <dt className="text-sm text-slate-600 dark:text-zinc-400">{t(`kpis.${k.key}`)}</dt>
            <dd className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{data.failed ? "—" : k.value.toLocaleString(locale)}</dd>
            {k.added !== null && !data.failed && (
              <dd className="mt-1 text-xs text-slate-600 dark:text-zinc-400">{t("added_this_month", { count: k.added })}</dd>
            )}
          </Link>
        ))}
      </dl>

      <div className="grid gap-6 xl:grid-cols-3">
        <section aria-labelledby="evolution" className={cn(CARD, "min-w-0 p-5 sm:p-6 xl:col-span-2")}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 id="evolution" className="font-serif text-lg font-bold text-slate-900 dark:text-white">{t("analytics.evolution")}</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">{t("analytics.period_total", { count: total, months })}</p>
            </div>
            <Segmented label={t("analytics.period")} value={months} onChange={setMonths} options={[{ value: 6, label: t("analytics.months", { count: 6 }) }, { value: 12, label: t("analytics.months", { count: 12 }) }]} />
          </div>
          <div className="my-5">
            <Segmented label={t("analytics.measure")} value={metric} onChange={setMetric} options={metrics.map((m) => ({ value: m, label: t(`metrics.${m}`) }))} />
          </div>
          {total > 0 ? <MonthlyBars rows={rows} unit={t(`metrics.${metric}`).toLowerCase()} /> : <Empty text={t("analytics.no_data")} />}
          <DataTable caption={t("analytics.table")} rows={rows} />
        </section>

        {isStaff && (
          <section aria-labelledby="a-traiter" className={cn(CARD, "p-5 sm:p-6")}>
            <h2 id="a-traiter" className="font-serif text-lg font-bold text-slate-900 dark:text-white">{t("todo.title")}</h2>
            {todo.length > 0 ? (
              <ul className="mt-3 divide-y divide-slate-200 dark:divide-zinc-800">
                {todo.map((item) => (
                  <li key={item.key}>
                    <Link href={to(item.href)} className="group flex min-h-14 items-center gap-4 py-3">
                      <span className="min-w-8 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{item.count}</span>
                      <span className="flex-1 text-sm text-slate-700 dark:text-zinc-300">{t(`todo.${item.key}`, { count: item.count })}</span>
                      <ArrowRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-1" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-6 flex items-center gap-2 text-sm text-slate-600 dark:text-zinc-400">
                <Check className="h-4 w-4 text-green-700 dark:text-green-500" aria-hidden />
                {data.failed ? "—" : t("todo.empty")}
              </p>
            )}
          </section>
        )}
      </div>

      {isStaff && (
        <div className="grid gap-6 xl:grid-cols-3">
          <section aria-labelledby="dossiers" className={cn(CARD, "min-w-0 p-5 sm:p-6")}>
            <h2 id="dossiers" className="font-serif text-lg font-bold text-slate-900 dark:text-white">{t("analytics.cases_distribution")}</h2>
            <div className="mt-5">
              {totalCases > 0 ? (
                <RankedBars unit={t("metrics.cases").toLowerCase()} rows={data.casesByStatus.map((r) => ({ label: t(`status.${r.key}`), value: r.count }))} />
              ) : (
                <Empty text={t("analytics.no_cases")} />
              )}
            </div>
          </section>

          <section aria-labelledby="urgences" className={cn(CARD, "min-w-0 p-5 sm:p-6")}>
            <h2 id="urgences" className="font-serif text-lg font-bold text-slate-900 dark:text-white">{t("analytics.urgency")}</h2>
            <div className="mt-5">
              {data.totals.openCases > 0 ? (
                <RankedBars unit={t("metrics.cases").toLowerCase()} rows={data.casesByUrgency.map((r) => ({ label: t(`urgency.${r.key}`), value: r.count }))} />
              ) : (
                <Empty text={t("analytics.no_cases")} />
              )}
            </div>
          </section>

          <section aria-labelledby="activite" className={cn(CARD, "p-5 sm:p-6")}>
            <h2 id="activite" className="font-serif text-lg font-bold text-slate-900 dark:text-white">{t("activity.title")}</h2>
            {data.activity.length > 0 ? (
              <ol className="mt-4 space-y-1">
                {data.activity.map((item) => {
                  const { icon: Icon, href } = KIND[item.kind];
                  return (
                    <li key={`${item.kind}-${item.id}`}>
                      <Link href={to(href)} className="-mx-2 flex items-start gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-slate-50 dark:hover:bg-zinc-800/60">
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden />
                        <span className="min-w-0">
                          <span className="line-clamp-1 text-sm font-semibold text-slate-900 dark:text-white">{item.title}</span>
                          <span className="text-xs text-slate-600 dark:text-zinc-400">
                            {t(`kind.${item.kind}`)},{" "}
                            <time dateTime={item.date}>{new Date(item.date).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <Empty text={t("activity.empty")} />
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function Segmented<T extends string | number>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-zinc-800">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "min-h-9 rounded-lg px-3 text-sm font-semibold transition-colors",
            o.value === value ? "bg-white text-slate-900 shadow-sm dark:bg-zinc-950 dark:text-white" : "text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="flex min-h-40 items-center justify-center text-center text-sm text-slate-600 dark:text-zinc-400">{text}</p>;
}

function DataTable({ caption, rows }: { caption: string; rows: { label: string; value: number }[] }) {
  return (
    <details className="mt-4 text-sm">
      <summary className="w-fit cursor-pointer text-slate-600 underline-offset-4 hover:underline dark:text-zinc-400">{caption}</summary>
      <table className="mt-3 w-full max-w-xs">
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-t border-slate-200 dark:border-zinc-800">
              <th scope="row" className="py-1.5 text-left font-normal text-slate-600 dark:text-zinc-400">{r.label}</th>
              <td className="py-1.5 text-right font-semibold tabular-nums text-slate-900 dark:text-white">{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
