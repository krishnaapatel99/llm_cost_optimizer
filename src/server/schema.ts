import { z } from "zod";
import { QUALITY_VALUES, TASK_VALUES } from "../lib/intake";

export const REPORT_ID_PATTERN = /^[A-Za-z0-9_-]{6,16}$/;
export const SPEND_BANDS = [
  "lt_100",
  "100_1k",
  "1k_10k",
  "10k_50k",
  "50k_plus",
  "unknown",
] as const;

export const LineInputSchema = z.object({
  id: z.string().min(1).max(64),
  modelId: z.string().min(1).max(100),
  requestsPerMonth: z.number().min(0).max(10_000_000_000),
  inputTokens: z.number().min(0).max(2_000_000),
  outputTokens: z.number().min(0).max(2_000_000),
  task: z.enum(TASK_VALUES),
  quality: z.enum(QUALITY_VALUES),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export const ReportInputSchema = z.object({
  lines: z.array(LineInputSchema).min(1).max(8),
});

export const LeadInputSchema = z
  .object({
    kind: z.enum(["report", "price_alert"]),
    reportId: z.string().regex(REPORT_ID_PATTERN).optional(),
    email: z.string().trim().toLowerCase().max(254).email(),
    company: z.string().trim().max(120).optional(),
    role: z.string().trim().max(80).optional(),
    spendBand: z.enum(SPEND_BANDS).optional(),
    wantsCall: z.boolean().optional(),
    website: z.string().max(200).optional(), // honeypot: real users leave it empty
  })
  .refine((d) => d.kind !== "report" || Boolean(d.reportId), {
    message: "reportId is required for a report lead",
  });

export type LeadInput = z.infer<typeof LeadInputSchema>;