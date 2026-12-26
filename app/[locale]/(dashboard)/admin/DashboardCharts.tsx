"use client";

import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface Row {
  label: string;
  value: number;
}

const AXIS = { fill: "var(--chart-ink)", fontSize: 12 };

function ChartTooltip({ active, payload, label, unit }: { active?: boolean; payload?: { value?: number }[]; label?: string; unit: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
      <p className="text-slate-600 dark:text-zinc-400">{label}</p>
      <p className="mt-0.5 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
        {payload[0].value} <span className="font-normal">{unit}</span>
      </p>
    </div>
  );
}

/** Évolution mois par mois : une seule mesure à la fois, un seul axe. */
export function MonthlyBars({ rows, unit }: { rows: Row[]; unit: string }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={rows} margin={{ top: 8, right: 4, bottom: 0, left: -20 }} accessibilityLayer>
        <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
        <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={{ stroke: "var(--chart-grid)" }} interval="preserveStartEnd" minTickGap={12} />
        <YAxis allowDecimals={false} tick={AXIS} tickLine={false} axisLine={false} />
        <Tooltip cursor={{ fill: "var(--chart-grid)", opacity: 0.45 }} content={<ChartTooltip unit={unit} />} />
        <Bar dataKey="value" fill="var(--chart-main)" radius={[4, 4, 0, 0]} maxBarSize={24} animationDuration={500} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Répartition : barres horizontales, valeur écrite au bout. */
export function RankedBars({ rows, unit }: { rows: Row[]; unit: string }) {
  return (
    <ResponsiveContainer width="100%" height={rows.length * 36 + 8}>
      <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 32, bottom: 0, left: 0 }} accessibilityLayer>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis type="category" dataKey="label" width={116} tick={AXIS} tickLine={false} axisLine={false} />
        <Tooltip cursor={{ fill: "var(--chart-grid)", opacity: 0.45 }} content={<ChartTooltip unit={unit} />} />
        <Bar dataKey="value" fill="var(--chart-main)" radius={[0, 4, 4, 0]} maxBarSize={14} animationDuration={500}>
          <LabelList dataKey="value" position="right" style={{ fill: "var(--chart-ink)", fontSize: 12, fontWeight: 700 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
