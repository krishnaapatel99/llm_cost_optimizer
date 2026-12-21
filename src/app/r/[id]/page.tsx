import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Results } from "@/components/Results";
import { money } from "@/lib/format";
import { buildReport } from "@/lib/report";
import { getReport } from "@/server/report";

export const instant = false;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const stored = await getReport(id).catch(() => null);
  if (!stored) {
    return { title: "Report not found", robots: { index: false, follow: false } };
  }
  const report = buildReport(stored.lines);
  const title =
    report.verdict === "low"
      ? "Already efficient: LLM cost report"
      : `Could save ${money(report.annualSavings)} a year on LLM APIs`;
  const description = `Spend ${money(report.currentMonthly)}/month, could be ${money(report.optimisedMonthly)}/month. Free LLM cost report.`;
  return {
    title,
    description,
    robots: { index: false, follow: false }, // shared by link, not listed in search
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SharedReport({ params }: Props) {
  const { id } = await params;
  const stored = await getReport(id).catch(() => null);
  if (!stored) notFound();
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <Results report={buildReport(stored.lines)} />
    </main>
  );
}