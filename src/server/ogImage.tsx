import { ImageResponse } from "next/og";
import { money, percent } from "../lib/format";
import { buildReport } from "../lib/report";
import { getReport } from "./report";

export async function renderReportImage(id: string) {
  const stored = await getReport(id).catch(() => null);
  const report = stored ? buildReport(stored.lines) : null;
  const low = !report || report.verdict === "low";

  const headline = !report
    ? "Find out how much you overpay for LLM APIs"
    : low
      ? "Already running an efficient setup"
      : money(report.annualSavings);
  const sub = !report
    ? "Free LLM cost optimizer"
    : low
      ? `Only about ${money(report.monthlySavings)} a month left to save`
      : `a year in possible savings · ${money(report.currentMonthly)}/mo to ${money(report.optimisedMonthly)}/mo (${percent(report.savingsRate)} less)`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(135deg, #065f46, #0f766e)",
          color: "white",
        }}
      >
        <div style={{ display: "flex", fontSize: 36 }}>LLM Cost Optimizer</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: low ? 76 : 150,
              fontWeight: 700,
              lineHeight: 1.05,
            }}
          >
            {headline}
          </div>
          <div style={{ display: "flex", fontSize: 38, marginTop: 24 }}>
            {sub}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 30, opacity: 0.85 }}>
          Free, no login · by Meterline
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}