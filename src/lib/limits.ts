export const MAX_INPUT_CHARS = 1000;
export const RATE_LIMIT_MAX = 5; // AI requests per IP...
export const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // ...per 10 minutes
export const DAILY_CALL_CAP = 200; // hard cap on AI calls per day, all visitors
export const AI_TIMEOUT_MS = 12_000;