"use client";

import Link from "next/link";
import { LeverChart } from "@/components/LeverChart";
import { PriceAlertForm } from "@/components/PriceAlertForm";
import { SaveReport } from "@/components/SaveReport";
import type { TaskType } from "@/lib/engine";
import { money, percent } from "@/lib/format";
import type { LineReport, Report } from "@/lib/report";

const TASK_LABEL: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

const TIER_LABEL = { 1: "Small", 2: "Mid-tier", 3: "Flagship" } as const;

const card =
  "rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900";

function StatCard(props: { label: string; value: string; sub: string }) {
  return (
    <div className={card}>
      <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
        {props.label}
      </p>
      <p className="mt-1 text-4xl font-bold tracking-tight">{props.value}</p>
      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
        {props.sub}
      </p>
    </div>
  );
}

function MeterlineCallout({ report }: { report: Report }) {
  const selfServe = report.monthlySavings - report.levers.committed;
  return (
    <aside
      aria-label="Capture more of this saving with Meterline"
      className="rounded-2xl border border-indigo-300 bg-indigo-50 p-6 text-indigo-950 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-50"
    >
      <h3 className="text-lg font-semibold">
        This is a large saving, so it is worth capturing all of it
      </h3>
      <p className="mt-2 text-sm">
        About {money(selfServe)} a month comes from changes you can make
        yourself: cheaper models, caching and batch pricing. Meterline committed
        capacity adds roughly {money(report.levers.committed)} a month on top
        (we assumed a flat 20% off list price), and the Meterline routing
        gateway sends each request to the cheapest model that can handle it, so
        you do not have to build that yourself.
      </p>
      <a
        href="#save-report"
        className="mt-4 inline-block rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
      >
        Talk to Meterline
      </a>
    </aside>
  );
}

function EfficientCallout({ report }: { report: Report }) {
  return (
    <aside
      aria-label="Your setup is already efficient"
      className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-50"
    >
      <h3 className="text-lg font-semibold">
        You are already running an efficient setup
      </h3>
      <p className="mt-2 text-sm">
        We found about {money(report.monthlySavings)} a month in possible
        savings. That is small, and we would rather tell you so than invent
        more. Either your spend is low or your models already match your needs.
        Prices change often, so we can tell you when they drop for your stack.
      </p>
      <PriceAlertForm />
    </aside>
  );
}

function LineCard({ item, index }: { item: LineReport; index: number }) {
  const titleId = `line-${index}-title`;
  return (
    <article className={card} aria-labelledby={titleId}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 id={titleId} className="text-base font-semibold">
            Line {index + 1}: {TASK_LABEL[item.line.task]}
          </h4>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {item.line.requestsPerMonth.toLocaleString("en-US")} requests a
            month
          </p>
        </div>
        <p className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100">
          Save {money(item.savings)} a month
        </p>
      </header>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-neutral-600 dark:text-neutral-400">
            Today
          </dt>
          <dd className="text-sm font-medium">
            {item.currentModel.provider} {item.currentModel.name} ·{" "}
            {money(item.currentCost)} a month
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-neutral-600 dark:text-neutral-400">
            Recommended
          </dt>
          <dd className="text-sm font-medium">
            {item.recommendedModel.provider} {item.recommendedModel.name} ·{" "}
            {money(item.finalCost)} a month
          </dd>
        </div>
      </dl>

      <p className="mt-4 text-sm">{item.reason}</p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <caption className="sr-only">
            Top model options for line {index + 1}, cheapest first
          </caption>
          <thead>
            <tr className="border-b border-neutral-300 text-xs uppercase tracking-wide text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
              <th scope="col" className="py-2 pr-3 font-medium">
                Model
              </th>
              <th scope="col" className="py-2 pr-3 font-medium">
                Tier
              </th>
              <th scope="col" className="py-2 pr-3 font-medium">
                Cost a month
              </th>
              <th scope="col" className="py-2 pr-3 font-medium">
                Saves
              </th>
              <th scope="col" className="py-2 font-medium">
                Trade-off
              </th>
            </tr>
          </thead>
          <tbody>
            {item.options.map((o, i) => (
              <tr
                key={o.model.id}
                className="border-b border-neutral-200 align-top dark:border-neutral-800"
              >
                <th scope="row" className="py-2 pr-3 font-medium">
                  {o.model.provider} {o.model.name}
                  {o.isCurrent ? " (current)" : ""}
                  {i === 0 ? (
                    <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-semibold text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100">
                      Best
                    </span>
                  ) : null}
                </th>
                <td className="py-2 pr-3">{TIER_LABEL[o.model.tier]}</td>
                <td className="py-2 pr-3">{money(o.finalCost)}</td>
                <td className="py-2 pr-3">{money(o.savings)}</td>
                <td className="py-2 text-neutral-700 dark:text-neutral-300">
                  {o.tradeOff}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}

export function Results({
  report,
  mode = "owner",
}: {
  report: Report;
  mode?: "owner" | "public";
}) {
  const isOwner = mode === "owner";

  if (report.lines.length === 0 || report.currentMonthly <= 0) {
    return (
      <section id="results" aria-labelledby="results-heading" className={card}>
        <h2 id="results-heading" className="text-xl font-bold">
          Your report
        </h2>
        <p className="mt-2 text-sm">
          Enter at least one line with a request count and token counts to see
          your savings.
        </p>
      </section>
    );
  }

  return (
    <section
      id="results"
      aria-labelledby="results-heading"
      className="space-y-6"
    >
      <h2 id="results-heading" className="text-2xl font-bold">
        {isOwner ? "Your report" : "Shared LLM cost report"}
      </h2>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={isOwner ? "You spend now" : "Spends now"}
          value={money(report.currentMonthly)}
          sub="per month"
        />
        <StatCard
          label={isOwner ? "You could spend" : "Could spend"}
          value={money(report.optimisedMonthly)}
          sub="per month, after optimising"
        />
        <div className="rounded-2xl bg-emerald-700 bg-linear-to-br from-emerald-700 to-teal-800 p-6 text-white shadow-lg">
          <p className="text-sm font-medium text-emerald-100">
            {isOwner ? "You could save" : "Could save"}
          </p>
          <p className="mt-1 text-4xl font-bold tracking-tight">
            {money(report.annualSavings)}
          </p>
          <p className="mt-1 text-sm text-emerald-100">
            per year · {money(report.monthlySavings)} a month (
            {percent(report.savingsRate)})
          </p>
        </div>
      </div>

      {isOwner && report.verdict === "high" ? (
        <MeterlineCallout report={report} />
      ) : null}
      {isOwner && report.verdict === "low" ? (
        <EfficientCallout report={report} />
      ) : null}

      <div className={card}>
        <h3 className="text-lg font-semibold">Where the savings come from</h3>
        <p className="mb-2 text-sm text-neutral-600 dark:text-neutral-400">
          Monthly savings by lever, across all lines.
        </p>
        <LeverChart levers={report.levers} />
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Line by line</h3>
        {report.lines.map((item, i) => (
          <LineCard key={item.line.id} item={item} index={i} />
        ))}
      </div>

      {report.skipped > 0 ? (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {report.skipped} line(s) were left out because their model could not
          be found.
        </p>
      ) : null}

      <details className={card}>
        <summary className="cursor-pointer text-sm font-semibold">
          How we calculated this
        </summary>
        <div className="mt-3 space-y-2 text-sm">
          <p>
            Levers are applied in this order, and each one starts from the cost
            left by the previous one, so a saving is never counted twice: model
            downgrade, routing, prompt caching, batch pricing, then the Meterline
            committed discount.
          </p>
          <p>
            Routing assumes a share of easy requests (for example 70% for
            classification, 40% for chat) goes to a small model, and is skipped
            when you require a frontier model. The Meterline discount is an
            assumed flat 20% off list price. Prices were last checked on{" "}
            {report.pricesCheckedOn}.
          </p>
          <p>
            Not counted here: response caching (reusing a stored answer for a
            repeated question), output-token limits (capping how long answers
            can be) and limits on how many retrieved document chunks you send.
            Teams we spoke to use these, and they can lower your bill further.
          </p>
        </div>
      </details>

      {isOwner ? (
        <SaveReport report={report} />
      ) : (
        <section className={card}>
          <h3 className="text-lg font-semibold">Check your own LLM costs</h3>
          <p className="mt-1 text-sm">
            This shared report shows models, volumes and savings only. It takes
            about a minute to run yours.
          </p>
          <Link
            href="/"
            className="mt-3 inline-block rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Run your own report
          </Link>
        </section>
      )}
    </section>
  );
}