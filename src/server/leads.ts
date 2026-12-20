import type { LeadInput } from "./schema";
import { supabase } from "./supabase";

export async function saveLead(input: LeadInput): Promise<void> {
  const { error } = await supabase()
    .from("leads")
    .insert({
      report_id: input.reportId ?? null,
      kind: input.kind,
      email: input.email,
      company: input.company || null,
      role: input.role || null,
      spend_band: input.spendBand ?? null,
      wants_call: input.wantsCall ?? false,
    });
  if (error) throw new Error("db_error");
}