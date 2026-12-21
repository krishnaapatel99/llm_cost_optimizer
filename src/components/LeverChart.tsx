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
import { memo } from "react";

const LEVERS: { key: keyof LeverTotals; label: string; color: string }[] = [
  { key: "downgrade", label: "Model downgrade", color: "#34d399" },
  { key: "routing", label: "Routing", color: "#2dd4bf" },
  { key: "caching", label: "Prompt caching", color: "#38bdf8" },
  { key: "batch", label: "Batch pricing", color: "#818cf8" },
  { key: "committed", label: "Meterline 20%", color: "#c084fc" },
];

export const LeverChart = memo(function LeverChart({ levers }: { levers: LeverTotals }) {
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
      className="h-72 w-full"
    >
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ left: 8, right: 24, top: 8, bottom: 8 }}
        >
          <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
          <XAxis
            type="number"
            tickFormatter={(v) => money(Number(v))}
            tick={{ fill: "#9aa39d", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={128}
            tick={{ fill: "#c5cdc8", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(v) => money(Number(v))}
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            contentStyle={{
              background: "#161a18",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12,
              color: "#e8eeea",
              fontSize: 12,
            }}
            itemStyle={{ color: "#e8eeea" }}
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
});