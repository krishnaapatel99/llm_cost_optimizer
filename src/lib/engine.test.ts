import { describe, it, expect } from "vitest";
import { analyzeLine, type WorkloadLine } from "./engine";
import type { Model } from "../data/model";

const mk = (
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

const MODELS = [
  mk("big", 3, 10, 30, 1, 0.5),
  mk("mid", 2, 2, 6, 0.2, 0.5),
  mk("small", 1, 0.2, 0.6, 0.02, 0.5),
];

const base: WorkloadLine = {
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

describe("cost engine", () => {
  it("computes current cost from per-token prices", () => {
    // 100k * (1000*10 + 200*30) / 1M = 1600
    expect(analyzeLine(base, MODELS).currentCost).toBeCloseTo(1600);
  });

  it("downgrades to the cheapest model that meets quality", () => {
    expect(analyzeLine(base, MODELS).recommendedModelId).toBe("mid");
  });

  it("keeps a frontier requirement on the frontier model", () => {
    const r = analyzeLine({ ...base, quality: "frontier" }, MODELS);
    expect(r.recommendedModelId).toBe("big");
    expect(r.levers.downgrade).toBe(0);
  });

  it("does not double-count: lever savings add up to total savings", () => {
    const line = { ...base, repeatedPrefixShare: 0.6, batchableShare: 0.3 };
    const r = analyzeLine(line, MODELS);
    const sum = Object.values(r.levers).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(r.currentCost - r.finalCost);
  });

  it("caching saving is smaller on the downgraded model", () => {
    const withCache = { ...base, repeatedPrefixShare: 0.6 };
    const keep = analyzeLine({ ...withCache, quality: "frontier" }, MODELS);
    const swap = analyzeLine(withCache, MODELS);
    expect(swap.levers.caching).toBeLessThan(keep.levers.caching);
  });

  it("skips routing when the line was already downgraded", () => {
    expect(analyzeLine(base, MODELS).levers.routing).toBe(0);
  });

  it("never reports negative savings", () => {
    const r = analyzeLine(base, MODELS);
    Object.values(r.levers).forEach((v) => expect(v).toBeGreaterThanOrEqual(0));
  });

  it("applies the 20% committed discount last", () => {
    const r = analyzeLine({ ...base, quality: "frontier" }, MODELS);
    expect(r.levers.committed).toBeGreaterThan(0);
    expect(r.finalCost).toBeLessThan(r.currentCost);
  });
});