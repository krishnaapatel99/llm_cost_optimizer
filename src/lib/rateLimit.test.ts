import { describe, it, expect } from "vitest";
import { createDailyCap, createRateLimiter, windowStart } from "./rateLimit";

describe("rate limiting", () => {
  it("blocks an IP after the maximum inside the window", () => {
    const limiter = createRateLimiter(2, 1000);
    expect(limiter.allow("ip", 0)).toBe(true);
    expect(limiter.allow("ip", 10)).toBe(true);
    expect(limiter.allow("ip", 20)).toBe(false);
  });

  it("allows the IP again after the window passes", () => {
    const limiter = createRateLimiter(1, 1000);
    expect(limiter.allow("ip", 0)).toBe(true);
    expect(limiter.allow("ip", 500)).toBe(false);
    expect(limiter.allow("ip", 1500)).toBe(true);
  });

  it("limits each IP separately", () => {
    const limiter = createRateLimiter(1, 1000);
    expect(limiter.allow("a", 0)).toBe(true);
    expect(limiter.allow("b", 0)).toBe(true);
  });

  it("stops at the daily cap and resets the next day", () => {
    const cap = createDailyCap(2);
    const day1 = new Date("2026-12-18T10:00:00Z");
    expect(cap.take(day1)).toBe(true);
    expect(cap.take(day1)).toBe(true);
    expect(cap.take(day1)).toBe(false);
    expect(cap.take(new Date("2026-12-19T10:00:00Z"))).toBe(true);
  });

  it("correctly calculates the window start", () => {
    expect(windowStart(0, 1000)).toBe(0);
    expect(windowStart(1000, 1000)).toBe(1000);
    expect(windowStart(1500, 1000)).toBe(1000);
    expect(windowStart(2000, 1000)).toBe(2000);
  });
});

describe("windowStart", () => {
  it("rounds down to the start of the fixed window", () => {
    expect(windowStart(125_000, 60_000)).toBe(120_000);
    expect(windowStart(120_000, 60_000)).toBe(120_000);
  });
});