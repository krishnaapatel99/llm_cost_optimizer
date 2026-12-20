import { NextResponse } from "next/server";
import { LEAD_RATE } from "@/lib/limits";
import { buildReport } from "@/lib/report";
import { sendReportEmail } from "@/server/email";
import { allowRequest } from "@/server/guard"; 
import { fail, siteOrigin, tooLarge } from "@/server/http";
import { saveLead } from "@/server/leads";
import { getReport } from "@/server/report";
import { LeadInputSchema } from "@/server/schema";

export async function POST(request: Request) {
  if (tooLarge(request, 5_000)) return fail("too_large", 413);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("bad_request", 400);
  }
  const parsed = LeadInputSchema.safeParse(body);
  if (!parsed.success) return fail("bad_request", 400);
  const lead = parsed.data;

  // Honeypot: bots fill the hidden field. Pretend it worked and store nothing.
  if (lead.website) return NextResponse.json({ ok: true, emailSent: false });

  if (!(await allowRequest(request, "lead", LEAD_RATE.max, LEAD_RATE.windowSec))) {
    return fail("rate_limited", 429);
  }

  let stored = null;
  if (lead.reportId) {
    stored = await getReport(lead.reportId).catch(() => null);
    if (!stored) return fail("report_not_found", 404);
  }

  try {
    await saveLead(lead);
  } catch {
    return fail("save_failed", 503);
  }

  let emailSent = false;
  if (lead.kind === "report" && stored) {
    const link = `${siteOrigin(request)}/r/${stored.id}`;
    emailSent = await sendReportEmail(lead.email, link, buildReport(stored.lines));
  }
  return NextResponse.json({ ok: true, emailSent });
}