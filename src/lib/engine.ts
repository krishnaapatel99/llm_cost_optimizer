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

// Assumed share of requests a small model can handle for each task type.
// These are assumptions: explain them in README "Decisions".
export const ROUTING_SHARE: Record<TaskType, number> = {
  classification: 0.7,
  summarisation: 0.5,
  chat: 0.4,
  rag: 0.4,
  code: 0.2,
  agentic: 0.2,
};

const REQUIRED_TIER: Record<Quality, Tier> = {
  frontier: 3,
  good_enough: 2,
  cheapest: 1,
};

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

export function pickDowngrade(
  line: WorkloadLine,
  current: Model,
  models: Model[],
): Model {
  const need = REQUIRED_TIER[line.quality];
  const better = models
    .filter((m) => m.tier >= need && plainCost(m, line) < plainCost(current, line))
    .sort((a, b) => plainCost(a, line) - plainCost(b, line));
  return better[0] ?? current;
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
  const target = pickDowngrade(line, current, models);
  const downgraded = target.id !== current.id;

  // Routing only applies if we did not already downgrade, and the small
  // model is really cheaper than the model we keep.
  const routeShare =
    !downgraded && small.id !== target.id && plainCost(small, line) < plainCost(target, line)
      ? ROUTING_SHARE[line.task]
      : 0;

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