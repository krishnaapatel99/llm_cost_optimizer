import { MODELS, type Model, type Tier } from "../data/model";

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";
export type Quality = "frontier" | "good_enough" | "cheapest";

export type WorkloadLine = {
  id: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: Quality;
  repeatedPrefixShare: number; // 0 to 1
  batchableShare: number; // 0 to 1
};

// Meterline committed-capacity discount: flat 20% off, stated assumption.
export const METERLINE_DISCOUNT = 0.2;

// Assumed share of requests a small model can handle, per task type.
// These are assumptions: explain them in README "Decisions".
export const ROUTING_SHARE: Record<TaskType, number> = {
  classification: 0.7,
  summarisation: 0.5,
  chat: 0.4,
  rag: 0.4,
  code: 0.2,
  agentic: 0.2,
};

// Minimum model tier (1 small, 2 mid, 3 flagship) per task type and quality
// requirement. Evidence and judgment calls are in MODEL_TIERS.md.
export const REQUIRED_TIER: Record<TaskType, Record<Quality, Tier>> = {
  classification: { frontier: 3, good_enough: 1, cheapest: 1 },
  summarisation: { frontier: 3, good_enough: 2, cheapest: 1 },
  chat: { frontier: 3, good_enough: 2, cheapest: 1 },
  rag: { frontier: 3, good_enough: 2, cheapest: 1 },
  code: { frontier: 3, good_enough: 2, cheapest: 1 },
  agentic: { frontier: 3, good_enough: 3, cheapest: 1 },
};

export function requiredTier(task: TaskType, quality: Quality): Tier {
  return REQUIRED_TIER[task][quality];
}

function costOn(
  m: Model,
  requests: number,
  inTok: number,
  outTok: number,
  cachedShare: number,
  batchShare: number,
): number {
  const cacheRate = m.cacheReadPer1M ?? m.inputPer1M;
  const inputPerReq =
    inTok * (1 - cachedShare) * m.inputPer1M + inTok * cachedShare * cacheRate;
  const outputPerReq = outTok * m.outputPer1M;
  const base = (requests * (inputPerReq + outputPerReq)) / 1_000_000;
  return base * (1 - batchShare * (m.batchDiscount ?? 0));
}

function costMix(
  target: Model,
  small: Model,
  line: WorkloadLine,
  routeShare: number,
  cachedShare: number,
  batchShare: number,
): number {
  const { requestsPerMonth: r, inputTokens: i, outputTokens: o } = line;
  return (
    routeShare * costOn(small, r, i, o, cachedShare, batchShare) +
    (1 - routeShare) * costOn(target, r, i, o, cachedShare, batchShare)
  );
}

function plainCost(m: Model, line: WorkloadLine): number {
  return costOn(
    m,
    line.requestsPerMonth,
    line.inputTokens,
    line.outputTokens,
    0,
    0,
  );
}

function cheapestSmall(line: WorkloadLine, models: Model[]): Model {
  const tier1 = models.filter((m) => m.tier === 1);
  const pool = tier1.length > 0 ? tier1 : models;
  return [...pool].sort((a, b) => plainCost(a, line) - plainCost(b, line))[0];
}

// Routing applies only when we keep the current model, the user does not
// require a frontier model, and the small model is really cheaper.
function routeShareFor(
  line: WorkloadLine,
  target: Model,
  small: Model,
  isCurrent: boolean,
): number {
  if (!isCurrent) return 0;
  if (line.quality === "frontier") return 0;
  if (small.id === target.id) return 0;
  if (plainCost(small, line) >= plainCost(target, line)) return 0;
  return ROUTING_SHARE[line.task];
}

function finalCostFor(
  line: WorkloadLine,
  target: Model,
  small: Model,
  isCurrent: boolean,
): number {
  const share = routeShareFor(line, target, small, isCurrent);
  const beforeDiscount = costMix(
    target,
    small,
    line,
    share,
    line.repeatedPrefixShare,
    line.batchableShare,
  );
  return beforeDiscount * (1 - METERLINE_DISCOUNT);
}

export type ModelOption = {
  modelId: string;
  finalCost: number;
  isCurrent: boolean;
};

// Candidates: the current model, plus every model that meets the quality
// requirement and is cheaper before any lever. Sorted by cost after all levers.
export function rankOptions(
  line: WorkloadLine,
  models: Model[] = MODELS,
): ModelOption[] {
  const current = models.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);
  const small = cheapestSmall(line, models);
  const need = requiredTier(line.task, line.quality);
  const currentPlain = plainCost(current, line);

  return models
    .filter(
      (m) =>
        m.id === current.id ||
        (m.tier >= need && plainCost(m, line) < currentPlain),
    )
    .map((m) => ({
      modelId: m.id,
      isCurrent: m.id === current.id,
      finalCost: finalCostFor(line, m, small, m.id === current.id),
    }))
    .sort(
      (a, b) =>
        a.finalCost - b.finalCost || Number(b.isCurrent) - Number(a.isCurrent),
    );
}

export type LineResult = {
  currentCost: number;
  finalCost: number;
  recommendedModelId: string;
  levers: {
    downgrade: number;
    routing: number;
    caching: number;
    batch: number;
    committed: number;
  };
};

export function analyzeLine(
  line: WorkloadLine,
  models: Model[] = MODELS,
): LineResult {
  const current = models.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const small = cheapestSmall(line, models);
  const best = rankOptions(line, models)[0];
  const target = models.find((m) => m.id === best.modelId) ?? current;
  const isCurrent = target.id === current.id;
  const routeShare = routeShareFor(line, target, small, isCurrent);

  // Each lever is the cost before it minus the cost after it, so the five
  // savings always add up to currentCost - finalCost (no double-counting).
  const c0 = costMix(current, small, line, 0, 0, 0);
  const c1 = costMix(target, small, line, 0, 0, 0);
  const c2 = costMix(target, small, line, routeShare, 0, 0);
  const c3 = costMix(target, small, line, routeShare, line.repeatedPrefixShare, 0);
  const c4 = costMix(
    target,
    small,
    line,
    routeShare,
    line.repeatedPrefixShare,
    line.batchableShare,
  );
  const c5 = c4 * (1 - METERLINE_DISCOUNT);

  return {
    currentCost: c0,
    finalCost: c5,
    recommendedModelId: target.id,
    levers: {
      downgrade: c0 - c1,
      routing: c1 - c2,
      caching: c2 - c3,
      batch: c3 - c4,
      committed: c4 - c5,
    },
  };
}