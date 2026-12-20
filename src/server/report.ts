import { randomBytes } from "node:crypto";
import { cache } from "react";
import { z } from "zod";
import type { WorkloadLine } from "../lib/engine";
import { buildReport } from "../lib/report";
import { LineInputSchema, REPORT_ID_PATTERN } from "./schema";
import { supabase } from "./supabase";

const StoredLinesSchema = z.array(LineInputSchema).min(1).max(8);

export type StoredReport = {
  id: string;
  lines: WorkloadLine[];
  createdAt: string;
};

// Only workload data is stored here. Email and company live in `leads`,
// so the public report can never leak them.
export async function createReport(
  lines: WorkloadLine[],
): Promise<{ id: string }> {
  const report = buildReport(lines);
  if (report.lines.length === 0) throw new Error("no_valid_lines");

  const row = {
    lines: report.lines.map((l) => l.line),
    current_monthly: report.currentMonthly,
    optimised_monthly: report.optimisedMonthly,
    monthly_savings: report.monthlySavings,
  };
  for (let attempt = 0; attempt < 3; attempt++) {
    const id = randomBytes(6).toString("base64url");
    const { error } = await supabase().from("reports").insert({ id, ...row });
    if (!error) return { id };
    if (error.code !== "23505") break; // 23505 = id collision, try again
  }
  throw new Error("db_error");
}

export const getReport = cache(
  async (id: string): Promise<StoredReport | null> => {
    if (!REPORT_ID_PATTERN.test(id)) return null;
    const { data, error } = await supabase()
      .from("reports")
      .select("id, lines, created_at")
      .eq("id", id)
      .maybeSingle();
    if (error || !data) return null;
    const parsed = StoredLinesSchema.safeParse(data.lines);
    if (!parsed.success) return null;
    return { id: data.id, lines: parsed.data, createdAt: data.created_at };
  },
);