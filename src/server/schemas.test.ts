import { describe, it, expect } from "vitest";
import { LeadInputSchema, ReportInputSchema } from "./schema";

const line = {
  id: "a",
  modelId: "openai-gpt-6-luna",
  requestsPerMonth: 1000,
  inputTokens: 500,
  outputTokens: 100,
  task: "chat",
  quality: "good_enough",
  repeatedPrefixShare: 0.2,
  batchableShare: 0,
};

describe("report input schema", () => {
  it("accepts a valid report", () => {
    expect(ReportInputSchema.safeParse({ lines: [line] }).success).toBe(true);
  });
  it("rejects negative volumes", () => {
    const bad = { lines: [{ ...line, requestsPerMonth: -1 }] };
    expect(ReportInputSchema.safeParse(bad).success).toBe(false);
  });
  it("rejects more than eight lines", () => {
    const many = { lines: Array.from({ length: 9 }, () => line) };
    expect(ReportInputSchema.safeParse(many).success).toBe(false);
  });
  it("rejects shares above 1", () => {
    const bad = { lines: [{ ...line, batchableShare: 1.5 }] };
    expect(ReportInputSchema.safeParse(bad).success).toBe(false);
  });
});

describe("lead input schema", () => {
  it("accepts a price alert and lowercases the email", () => {
    const r = LeadInputSchema.safeParse({ kind: "price_alert", email: " A@B.com " });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.email).toBe("a@b.com");
  });
  it("rejects an invalid email", () => {
    expect(
      LeadInputSchema.safeParse({ kind: "price_alert", email: "nope" }).success,
    ).toBe(false);
  });
  it("requires a report id for a report lead", () => {
    expect(
      LeadInputSchema.safeParse({ kind: "report", email: "a@b.com" }).success,
    ).toBe(false);
  });
  it("rejects an unknown spend band", () => {
    const r = LeadInputSchema.safeParse({
      kind: "price_alert",
      email: "a@b.com",
      spendBand: "lots",
    });
    expect(r.success).toBe(false);
  });
});