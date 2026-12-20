import { describe, it, expect } from "vitest";
import { buildReport } from "./report";
import { TEST_MODELS as MODELS, baseLine as base } from "./testFixtures";

describe("report", () => {
  it("adds lines up into headline totals", () => {
    const r = buildReport([base, { ...base, id: "b" }], MODELS);
    expect(r.currentMonthly).toBeCloseTo(3200);
    expect(r.monthlySavings).toBeCloseTo(r.currentMonthly - r.optimisedMonthly);
    expect(r.annualSavings).toBeCloseTo(r.monthlySavings * 12);
  });

  it("lever totals add up to the monthly savings", () => {
    const line = { ...base, repeatedPrefixShare: 0.5, batchableShare: 0.4 };
    const r = buildReport([line], MODELS);
    const sum = Object.values(r.levers).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(r.monthlySavings);
  });

  it("flags high savings above $1,000 a month", () => {
    expect(buildReport([base], MODELS).verdict).toBe("high");
  });

  it("flags low savings below $50 a month", () => {
    const tiny = { ...base, requestsPerMonth: 10 };
    expect(buildReport([tiny], MODELS).verdict).toBe("low");
  });

  it("skips lines with an unknown model and counts them", () => {
    const r = buildReport([{ ...base, modelId: "nope" }], MODELS);
    expect(r.lines).toHaveLength(0);
    expect(r.skipped).toBe(1);
  });

  it("gives a one-sentence reason that names the recommended model", () => {
    const r = buildReport([base], MODELS);
    expect(r.lines[0].reason).toContain("mid");
  });

  it("lists at most three options with the recommended model first", () => {
    const r = buildReport([base], MODELS);
    expect(r.lines[0].options.length).toBeLessThanOrEqual(3);
    expect(r.lines[0].options[0].model.id).toBe(r.lines[0].recommendedModel.id);
  });
});