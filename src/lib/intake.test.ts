import { describe, it, expect } from "vitest";
import { parseIntakeJson, toWorkloadLines } from "./intake";
import { TEST_MODELS } from "./testFixtures";

const good = {
  lines: [
    {
      label: "support bot",
      modelId: "big",
      requestsPerMonth: 40000,
      inputTokens: 2000,
      outputTokens: 300,
      task: "chat",
      quality: "good_enough",
      repeatedPrefixPercent: 70,
      batchablePercent: 0,
      inferred: ["inputTokens", "outputTokens", "quality"],
    },
  ],
};

let n = 0;
const nextId = () => `id-${++n}`;

describe("intake validation", () => {
  it("accepts valid AI output", () => {
    expect(parseIntakeJson(JSON.stringify(good)).ok).toBe(true);
  });

  it("accepts JSON wrapped in markdown fences", () => {
    const wrapped = "```json\n" + JSON.stringify(good) + "\n```";
    expect(parseIntakeJson(wrapped).ok).toBe(true);
  });

  it("rejects text that is not JSON", () => {
    expect(parseIntakeJson("Sure! Here is your workload").ok).toBe(false);
  });

  it("rejects an unknown task type", () => {
    const bad = { lines: [{ ...good.lines[0], task: "poetry" }] };
    expect(parseIntakeJson(JSON.stringify(bad)).ok).toBe(false);
  });

  it("rejects negative counts and percentages above 100", () => {
    const negative = { lines: [{ ...good.lines[0], requestsPerMonth: -5 }] };
    const tooHigh = { lines: [{ ...good.lines[0], repeatedPrefixPercent: 150 }] };
    expect(parseIntakeJson(JSON.stringify(negative)).ok).toBe(false);
    expect(parseIntakeJson(JSON.stringify(tooHigh)).ok).toBe(false);
  });

  it("rejects an empty list of lines", () => {
    expect(parseIntakeJson(JSON.stringify({ lines: [] })).ok).toBe(false);
  });
});

describe("intake conversion", () => {
  it("converts percentages to shares and marks inferred form fields", () => {
    const parsed = parseIntakeJson(JSON.stringify(good));
    if (!parsed.ok) throw new Error("expected valid");
    const { lines, inferred } = toWorkloadLines(parsed.data, TEST_MODELS, nextId);
    expect(lines[0].repeatedPrefixShare).toBeCloseTo(0.7);
    expect(inferred[lines[0].id]).toEqual(
      expect.arrayContaining(["inputTokens", "outputTokens", "quality"]),
    );
    expect(inferred[lines[0].id]).not.toContain("requestsPerMonth");
  });

  it("fills missing fields with defaults and marks them inferred", () => {
    const parsed = parseIntakeJson(
      JSON.stringify({ lines: [{ label: "x", modelId: "big" }] }),
    );
    if (!parsed.ok) throw new Error("expected valid");
    const { lines, inferred } = toWorkloadLines(parsed.data, TEST_MODELS, nextId);
    expect(lines[0].requestsPerMonth).toBe(10000);
    expect(inferred[lines[0].id]).toEqual(
      expect.arrayContaining(["requestsPerMonth", "task", "quality"]),
    );
  });

  it("replaces an unknown model id and flags it", () => {
    const bad = { lines: [{ ...good.lines[0], modelId: "gpt-4" }] };
    const parsed = parseIntakeJson(JSON.stringify(bad));
    if (!parsed.ok) throw new Error("expected valid");
    const { lines, inferred } = toWorkloadLines(parsed.data, TEST_MODELS, nextId);
    expect(lines[0].modelId).toBe("big");
    expect(inferred[lines[0].id]).toContain("modelId");
  });

  it("clamps absurdly large numbers", () => {
    const huge = { lines: [{ ...good.lines[0], inputTokens: 9e15 }] };
    const parsed = parseIntakeJson(JSON.stringify(huge));
    if (!parsed.ok) throw new Error("expected valid");
    const { lines } = toWorkloadLines(parsed.data, TEST_MODELS, nextId);
    expect(lines[0].inputTokens).toBe(2_000_000);
  });
});