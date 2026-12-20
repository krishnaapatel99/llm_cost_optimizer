import { describe, it, expect } from "vitest";
import { importUsageCsv, parseCsv } from "./csvImport";

const csv = [
  "date,model,num_requests,input_tokens,output_tokens",
  "2026-11-01,gpt-4o-mini,100,100000,20000",
  "2026-11-02,gpt-4o-mini,100,100000,20000",
].join("\n");

describe("usage csv import", () => {
  it("handles quoted commas", () => {
    expect(parseCsv('a,"b,c"\n1,2')).toEqual([["a", "b,c"], ["1", "2"]]);
  });
  it("averages tokens per request and scales to 30 days", () => {
    const r = importUsageCsv(csv, undefined, () => "x");
    if (!r.ok) throw new Error(r.error);
    expect(r.lines[0].requestsPerMonth).toBe(3000); // 200 requests over 2 days
    expect(r.lines[0].inputTokens).toBe(1000);
    expect(r.lines[0].outputTokens).toBe(200);
  });
  it("maps a small OpenAI model to the small OpenAI tier", () => {
    const r = importUsageCsv(csv, undefined, () => "x");
    if (!r.ok) throw new Error(r.error);
    expect(r.lines[0].modelId).toContain("openai");
  });
  it("refuses a file without a request count column", () => {
    const bad = "model,input_tokens,output_tokens\ngpt-4o,1,1";
    expect(importUsageCsv(bad).ok).toBe(false);
  });
});