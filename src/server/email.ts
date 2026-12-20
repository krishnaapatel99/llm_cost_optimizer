import { money } from "../lib/format";
import type { Report } from "../lib/report";

// Returns true only if Resend accepted the message. A failure never blocks
// saving the lead.
export async function sendReportEmail(
  to: string,
  link: string,
  report: Report,
): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return false;

  const low = report.verdict === "low";
  const subject = low
    ? "Your LLM cost report"
    : `Your LLM cost report: save ${money(report.annualSavings)} a year`;
  const summary = low
    ? `Your setup already looks efficient. We found about ${money(report.monthlySavings)} a month in possible savings.`
    : `You spend about ${money(report.currentMonthly)} a month and could spend about ${money(report.optimisedMonthly)}, saving ${money(report.annualSavings)} a year.`;
  const note = `These are estimates from list prices checked on ${report.pricesCheckedOn}, not a quote.`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        text: `${summary}\n\nYour report: ${link}\n\n${note}`,
        html: `<p>${summary}</p><p><a href="${link}">Open your report</a></p><p style="color:#555;font-size:12px">${note}</p>`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("Resend rejected the email, status", res.status);
      return false;
    }
    return true;
  } catch {
    console.error("Resend request failed");
    return false;
  }
}