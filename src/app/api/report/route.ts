import { NextResponse } from "next/server";
import { REPORT_RATE } from "@/lib/limits";
import { allowRequest } from "@/server/guard";
import { fail, tooLarge } from "@/server/http";
import { createReport } from "@/server/report";
import { ReportInputSchema } from "@/server/schema";

export async function POST(request: Request) {
  if (tooLarge(request, 20_000)) return fail("too_large", 413);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("bad_request", 400);
  }
  const parsed = ReportInputSchema.safeParse(body);
  if (!parsed.success) return fail("bad_request", 400);

  if (
    !(await allowRequest(request, "report", REPORT_RATE.max, REPORT_RATE.windowSec))
  ) {
    return fail("rate_limited", 429);
  }

  try {
    const { id } = await createReport(parsed.data.lines);
    return NextResponse.json({ id });
  } catch (e) {
    if (e instanceof Error && e.message === "no_valid_lines") {
      return fail("bad_request", 400);
    }
    return fail("save_failed", 503);
  }
}