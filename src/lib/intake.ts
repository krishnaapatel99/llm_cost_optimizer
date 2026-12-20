import { z } from "zod";
import { MODELS, type Model } from "../data/model";
import type { Quality, TaskType, WorkloadLine } from "./engine";

export const TASK_VALUES = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;
export const QUALITY_VALUES = ["frontier", "good_enough", "cheapest"] as const;

const count = z.number().min(0).nullable().default(null);
const percentValue = z.number().min(0).max(100).nullable().default(null);

const LineSchema = z.object({
  label: z.string().max(80).default(""),
  modelId: z.string().nullable().default(null),
  requestsPerMonth: count,
  inputTokens: count,
  outputTokens: count,
  task: z.enum(TASK_VALUES).nullable().default(null),
  quality: z.enum(QUALITY_VALUES).nullable().default(null),
  repeatedPrefixPercent: percentValue,
  batchablePercent: percentValue,
  inferred: z.array(z.string()).default([]),
});

export const IntakeSchema = z.object({
  lines: z.array(LineSchema).min(1).max(8),
});

export type IntakeData = z.infer<typeof IntakeSchema>;

export type ParseResult =
  | { ok: true; data: IntakeData }
  | { ok: false; error: string };

// Models sometimes wrap JSON in markdown fences even when told not to.
export function parseIntakeJson(raw: string): ParseResult {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  let json: unknown;
  try {
    json = JSON.parse(cleaned);
  } catch {
    return { ok: false, error: "not valid JSON" };
  }
  const parsed = IntakeSchema.safeParse(json);
  if (!parsed.success) {
    return { ok: false, error: "JSON does not match the schema" };
  }
  return { ok: true, data: parsed.data };
}

const LIMITS = { requests: 10_000_000_000, tokens: 2_000_000 };
const clamp = (n: number, max: number) => Math.round(Math.min(max, Math.max(0, n)));

// Maps the names the AI uses to the names of the form fields.
const FIELD_MAP: Record<string, keyof WorkloadLine> = {
  modelId: "modelId",
  requestsPerMonth: "requestsPerMonth",
  inputTokens: "inputTokens",
  outputTokens: "outputTokens",
  task: "task",
  quality: "quality",
  repeatedPrefixPercent: "repeatedPrefixShare",
  batchablePercent: "batchableShare",
};

export function toWorkloadLines(
  data: IntakeData,
  models: Model[] = MODELS,
  makeId: () => string = () => globalThis.crypto.randomUUID(),
): { lines: WorkloadLine[]; inferred: Record<string, string[]> } {
  const defaultModelId =
    models.find((m) => m.tier === 3)?.id ?? models[0].id;
  const lines: WorkloadLine[] = [];
  const inferred: Record<string, string[]> = {};

  for (const raw of data.lines) {
    const id = makeId();
    const guessed = new Set<string>();
    const aiGuessed = new Set(raw.inferred);

    const flag = (aiKey: string, isMissing: boolean) => {
      if (isMissing || aiGuessed.has(aiKey)) guessed.add(FIELD_MAP[aiKey]);
    };

    const knownModel =
      raw.modelId !== null && models.some((m) => m.id === raw.modelId);
    flag("modelId", !knownModel);
    flag("requestsPerMonth", raw.requestsPerMonth === null);
    flag("inputTokens", raw.inputTokens === null);
    flag("outputTokens", raw.outputTokens === null);
    flag("task", raw.task === null);
    flag("quality", raw.quality === null);
    flag("repeatedPrefixPercent", raw.repeatedPrefixPercent === null);
    flag("batchablePercent", raw.batchablePercent === null);

    lines.push({
      id,
      modelId: knownModel && raw.modelId ? raw.modelId : defaultModelId,
      requestsPerMonth: clamp(raw.requestsPerMonth ?? 10_000, LIMITS.requests),
      inputTokens: clamp(raw.inputTokens ?? 1_000, LIMITS.tokens),
      outputTokens: clamp(raw.outputTokens ?? 300, LIMITS.tokens),
      task: (raw.task ?? "chat") as TaskType,
      quality: (raw.quality ?? "good_enough") as Quality,
      repeatedPrefixShare: (raw.repeatedPrefixPercent ?? 0) / 100,
      batchableShare: (raw.batchablePercent ?? 0) / 100,
    });
    inferred[id] = Array.from(guessed);
  }
  return { lines, inferred };
}