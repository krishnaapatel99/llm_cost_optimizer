import { createHash } from "node:crypto";
import { windowStart } from "../lib/rateLimit";
import { clientIp } from "./http";
import { supabase } from "./supabase";

function ipKey(request: Request, bucket: string): string {
  const hash = createHash("sha256")
    .update(clientIp(request) + (process.env.IP_HASH_SALT ?? ""))
    .digest("hex")
    .slice(0, 32);
  return `${bucket}:${hash}`;
}

export async function allowRequest(
  request: Request,
  bucket: string,
  max: number,
  windowSec: number,
): Promise<boolean> {
  try {
    const start = new Date(windowStart(Date.now(), windowSec * 1000));

    const { data, error } = await supabase().rpc("hit_rate_limit", {
      p_key: ipKey(request, bucket),
      p_window_start: start.toISOString(),
      p_max: max,
    });

    if (error) {
      console.error("Rate limit error:", error);
      return false;
    }

    return data === true;
  } catch (error) {
    console.error("Rate limit exception:", error);
    return false;
  }
}

export async function takeAiCall(cap: number): Promise<boolean> {
  try {
    const day = new Date().toISOString().slice(0, 10);
    const { data, error } = await supabase().rpc("take_ai_call", {
      p_day: day,
      p_cap: cap,
    });
    return !error && data === true;
  } catch {
    return false;
  }
}