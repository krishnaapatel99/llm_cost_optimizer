import { describe, it, expect } from "vitest";
import { analyzeLine, rankOptions } from "./engine";
import { TEST_MODELS as MODELS, baseLine as base } from "./testFixtures";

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

  it("never routes traffic to a small model when quality must stay frontier", () => {
    const r = analyzeLine({ ...base, quality: "frontier" }, MODELS);
    expect(r.levers.routing).toBe(0);
  });

  it("lets a small model handle classification at good enough quality", () => {
    const r = analyzeLine({ ...base, task: "classification" }, MODELS);
    expect(r.recommendedModelId).toBe("small");
  });

  it("keeps agentic work on the flagship at good enough quality", () => {
    const r = analyzeLine({ ...base, task: "agentic" }, MODELS);
    expect(r.recommendedModelId).toBe("big");
  });

  it("ranks options by cost with the recommended model first", () => {
    const options = rankOptions(base, MODELS);
    expect(options[0].modelId).toBe(analyzeLine(base, MODELS).recommendedModelId);
    for (let i = 1; i < options.length; i++) {
      expect(options[i].finalCost).toBeGreaterThanOrEqual(options[i - 1].finalCost);
    }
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