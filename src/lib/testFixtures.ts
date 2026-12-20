import type { Model } from "../data/model";
import type { WorkloadLine } from "./engine";

export const mk = (
  id: string,
  tier: 1 | 2 | 3,
  inP: number,
  outP: number,
  cache: number | null,
  batch: number | null,
): Model => ({
  id,
  provider: "test",
  name: id,
  tier,
  inputPer1M: inP,
  outputPer1M: outP,
  cacheReadPer1M: cache,
  batchDiscount: batch,
  source: "test",
  checkedOn: "2026-12-17",
});

export const TEST_MODELS: Model[] = [
  mk("big", 3, 10, 30, 1, 0.5),
  mk("mid", 2, 2, 6, 0.2, 0.5),
  mk("small", 1, 0.2, 0.6, 0.02, 0.5),
];

export const baseLine: WorkloadLine = {
  id: "a",
  modelId: "big",
  requestsPerMonth: 100_000,
  inputTokens: 1000,
  outputTokens: 200,
  task: "chat",
  quality: "good_enough",
  repeatedPrefixShare: 0,
  batchableShare: 0,
};