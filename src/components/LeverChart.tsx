"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { money } from "@/lib/format";
import type { LeverTotals } from "@/lib/report";

const LEVERS: { key: keyof LeverTotals; label: string; color: string }[] = [
  { key: "downgrade", label: "Model downgrade", color: "#047857" },
  { key: "routing", label: "Routing", color: "#0f766e" },
  { key: "caching", label: "Prompt caching", color: "#0369a1" },
  { key: "batch", label: "Batch pricing", color: "#4338ca" },
  { key: "committed", label: "Meterline 20%", color: "#7e22ce" },
];

export function LeverChart({ levers }: { levers: LeverTotals }) {
  const data = LEVERS.map((l) => ({
    name: l.label,
    value: Math.round(levers[l.key] * 100) / 100,
    color: l.color,
  }));
  const summary = data.map((d) => `${d.name} ${money(d.value)}`).join(", ");

  return (
    <div
      role="img"
      aria-label={`Monthly savings by lever: ${summary}`}
      className="h-72 w-full text-neutral-700 dark:text-neutral-300"
    >
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ left: 8, right: 24, top: 8, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.3} />
          <XAxis
            type="number"
            tickFormatter={(v) => money(Number(v))}
            tick={{ fill: "currentColor", fontSize: 12 }}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={120}
            tick={{ fill: "currentColor", fontSize: 12 }}
          />
          <Tooltip
            formatter={(v) => money(Number(v))}
            cursor={{ fillOpacity: 0.1 }}
          />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}