export const MAX_INPUT_CHARS = 1000;
export const AI_TIMEOUT_MS = 12_000;

// Per-IP limits: max requests per window.
export const AI_RATE = { max: 5, windowSec: 10 * 60 };
export const REPORT_RATE = { max: 20, windowSec: 60 * 60 };
export const LEAD_RATE = { max: 5, windowSec: 60 * 60 };

// Daily spend cap, expressed as a call cap. Worst case per call on
// gemini-2.5-flash-lite: about 1,500 input tokens ($0.10 per 1M) plus 1,500
// output tokens ($0.40 per 1M) is about $0.00075. We assume $0.002 for a safety
// margin. If you change GEMINI_MODEL, update the estimate.
export const DAILY_BUDGET_USD = 3;
export const EST_COST_PER_AI_CALL_USD = 0.002;
export const DAILY_CALL_CAP = Math.floor(
  DAILY_BUDGET_USD / EST_COST_PER_AI_CALL_USD,
);