import { NextResponse } from "next/server";
import { MODELS } from "@/data/model";
import { parseIntakeJson, toWorkloadLines } from "@/lib/intake";
import { buildSystemPrompt } from "@/lib/intakePrompt";
import {
  AI_TIMEOUT_MS,
  DAILY_CALL_CAP,
  MAX_INPUT_CHARS,
  RATE_LIMIT_MAX,
  RATE_LIMIT_WINDOW_MS,
} from "@/lib/limits";
import { createDailyCap, createRateLimiter } from "@/lib/rateLimit";

// In-memory limits: they reset when the server instance restarts and are not
// shared between instances. Move them to Supabase in the lead-capture step.
const limiter = createRateLimiter(RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS);
const dailyCap = createDailyCap(DAILY_CALL_CAP);

function clientIp(request: Request): string {
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fail("ai_unavailable", 503);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("bad_request", 400);
  }
  const rawText = (body as { text?: unknown } | null)?.text;
  const text = typeof rawText === "string" ? rawText.trim() : "";
  if (!text) return fail("bad_request", 400);
  if (text.length > MAX_INPUT_CHARS) return fail("too_long", 413);

  if (!limiter.allow(clientIp(request))) return fail("rate_limited", 429);
  if (!dailyCap.take()) return fail("daily_cap", 503);

  const model = process.env.GEMINI_MODEL ?? "gemini-2.5-flash-lite";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: buildSystemPrompt(MODELS) }] },
          contents: [{ role: "user", parts: [{ text }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0,
            maxOutputTokens: 1500,
          },
        }),
        signal: controller.signal,
      },
    );
    if (!res.ok) return fail("ai_failed", 502);

    const data = await res.json();
    const raw: unknown = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof raw !== "string") return fail("ai_failed", 502);

    const parsed = parseIntakeJson(raw);
    if (!parsed.ok) return fail("invalid_ai_output", 502);

    return NextResponse.json(toWorkloadLines(parsed.data, MODELS));
  } catch {
    return fail("ai_failed", 504);
  } finally {
    clearTimeout(timer);
  }
}