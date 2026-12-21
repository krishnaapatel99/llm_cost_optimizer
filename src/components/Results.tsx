"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  Info,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import { LeverChart } from "@/components/LeverChart";
import { PriceAlertForm } from "@/components/PriceAlertForm";
import { SaveReport } from "@/components/SaveReport";
import { cardClass, primaryBtn } from "@/components/styles";
import type { Quality, TaskType } from "@/lib/engine";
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

const QUALITY_LABEL: Record<Quality, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

const TIER_LABEL = { 1: "Small", 2: "Mid-tier", 3: "Flagship" } as const;

function StatCard(props: {
  label: string;
  value: string;
  sub: string;
  icon: ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={`${cardClass} p-5 ${
        props.accent ? "border-emerald-400/30 bg-emerald-400/[0.07]" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-[#9aa39d] uppercase">
          {props.label}
        </p>
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${
            props.accent
              ? "bg-emerald-400/15 text-emerald-300"
              : "bg-white/5 text-[#c5cdc8]"
          }`}
        >
          {props.icon}
        </span>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-[#f4f7f5] tabular-nums sm:text-4xl">
        {props.value}
      </p>
      <p className="mt-1 text-sm text-[#9aa39d]">{props.sub}</p>
    </div>
  );
}

function Comparison({ report }: { report: Report }) {
  const max = Math.max(report.currentMonthly, report.optimisedMonthly, 1);
  const currentWidth = Math.max(6, (report.currentMonthly / max) * 100);
  const nextWidth = Math.max(6, (report.optimisedMonthly / max) * 100);
  return (
    <div className={`${cardClass} p-6`}>
      <h3 className="text-lg font-semibold text-[#f4f7f5]">
        Current vs optimized
      </h3>
      <p className="mt-1 text-sm text-[#9aa39d]">
        Monthly cost of the models you run today, next to the recommended setup.
      </p>
      <div className="mt-6 space-y-4">
        <div>
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="text-[#c5cdc8]">Current</span>
            <span className="font-medium tabular-nums text-[#f4f7f5]">
              {money(report.currentMonthly)}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-[#6d7872]"
              style={{ width: `${currentWidth}%` }}
            />
          </div>
        </div>
        <div>
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="text-emerald-200">Optimized</span>
            <span className="font-medium tabular-nums text-emerald-200">
              {money(report.optimisedMonthly)}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-emerald-400"
              style={{ width: `${nextWidth}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function MeterlineCallout({ report }: { report: Report }) {
  const selfServe = report.monthlySavings - report.levers.committed;
  return (
    <aside
      aria-label="Capture more of this saving with Meterline"
      className="rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.06] p-6 text-[#e7f6ee]"
    >
      <h3 className="text-lg font-semibold">
        This is a large saving, so it is worth capturing all of it
      </h3>
      <p className="mt-2 text-sm leading-6 text-[#c9e7d8]">
        About {money(selfServe)} a month comes from changes you can make
        yourself: cheaper models, caching and batch pricing. Meterline committed
        capacity adds roughly {money(report.levers.committed)} a month on top
        (we assumed a flat 20% off list price), and the Meterline routing
        gateway sends each request to the cheapest model that can handle it, so
        you do not have to build that yourself.
      </p>
      <a href="#save-report" className={`${primaryBtn} mt-4`}>
        Talk to Meterline
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </aside>
  );
}

function EfficientCallout({ report }: { report: Report }) {
  return (
    <aside
      aria-label="Your setup is already efficient"
      className="rounded-2xl border border-amber-300/30 bg-amber-300/[0.08] p-6 text-amber-50"
    >
      <h3 className="text-lg font-semibold">
        You are already running an efficient setup
      </h3>
      <p className="mt-2 text-sm leading-6 text-amber-100/90">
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
    <article className={`${cardClass} p-6`} aria-labelledby={titleId}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium tracking-[0.14em] text-[#8d9891]">
            WORKLOAD {index + 1}
          </p>
          <h4 id={titleId} className="mt-1 text-base font-semibold text-[#f4f7f5]">
            {TASK_LABEL[item.line.task]}
          </h4>
          <p className="text-sm text-[#9aa39d]">
            {item.line.requestsPerMonth.toLocaleString("en-US")} requests a month
          </p>
        </div>
        <p className="rounded-full bg-emerald-400/15 px-3 py-1 text-sm font-semibold text-emerald-200 ring-1 ring-emerald-400/25">
          Save {money(item.savings)} a month
        </p>
      </header>

      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#0e1211] p-4">
          <dt className="text-[11px] font-medium tracking-wide text-[#8d9891] uppercase">
            Today
          </dt>
          <dd className="mt-1 text-sm font-medium text-[#f4f7f5]">
            {item.currentModel.provider} {item.currentModel.name}
          </dd>
          <dd className="mt-1 text-sm tabular-nums text-[#c5cdc8]">
            {money(item.currentCost)} a month
          </dd>
        </div>
        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.05] p-4">
          <dt className="text-[11px] font-medium tracking-wide text-emerald-200/80 uppercase">
            Recommended
          </dt>
          <dd className="mt-1 text-sm font-medium text-[#f4f7f5]">
            {item.recommendedModel.provider} {item.recommendedModel.name}
          </dd>
          <dd className="mt-1 text-sm tabular-nums text-emerald-100">
            {money(item.finalCost)} a month
          </dd>
        </div>
      </dl>

      <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <p className="text-xs font-semibold tracking-wide text-[#c5cdc8] uppercase">
          Why this model
        </p>
        <p className="mt-2 text-sm leading-6 text-[#e8eeea]">{item.reason}</p>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <caption className="sr-only">
            Top model options for line {index + 1}, cheapest first
          </caption>
          <thead>
            <tr className="border-b border-white/10 text-[11px] tracking-wide text-[#8d9891] uppercase">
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
              <tr key={o.model.id} className="border-b border-white/10 align-top">
                <th scope="row" className="py-3 pr-3 font-medium text-[#f4f7f5]">
                  <span className="block">
                    {o.model.provider} {o.model.name}
                    {o.isCurrent ? " (current)" : ""}
                  </span>
                  {i === 0 ? (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-200">
                      <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                      Best match
                    </span>
                  ) : o.savings > 0.005 ? (
                    <span className="mt-1 inline-flex rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-[#d5ddd8]">
                      Lower cost
                    </span>
                  ) : null}
                </th>
                <td className="py-3 pr-3 text-[#c5cdc8]">{TIER_LABEL[o.model.tier]}</td>
                <td className="py-3 pr-3 tabular-nums text-[#e8eeea]">
                  {money(o.finalCost)}
                </td>
                <td className="py-3 pr-3 tabular-nums text-emerald-200">
                  {money(o.savings)}
                </td>
                <td className="py-3 text-[#b7c0bb]">{o.tradeOff}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}

function Explainability({ report }: { report: Report }) {
  return (
    <section aria-labelledby="method-heading" className={`${cardClass} p-6`}>
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-emerald-300">
          <Info className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h3 id="method-heading" className="text-lg font-semibold text-[#f4f7f5]">
            How we calculated this
          </h3>
          <p className="mt-1 text-sm text-[#9aa39d]">
            Every recommendation is a calculation you can retrace. Prices were last checked on{" "}
            {report.pricesCheckedOn}.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#0e1211] p-4">
          <h4 className="text-sm font-semibold text-[#f4f7f5]">Pricing assumptions</h4>
          <p className="mt-2 text-sm leading-6 text-[#c5cdc8]">
            Routing assumes a share of easy requests (for example 70% for classification, 40% for chat) goes to a small model, and is skipped when you require a frontier model. The Meterline discount is an assumed flat 20% off list price.
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#0e1211] p-4">
          <h4 className="text-sm font-semibold text-[#f4f7f5]">
            Optimization strategies
          </h4>
          <p className="mt-2 text-sm leading-6 text-[#c5cdc8]">
            Levers are applied in this order, and each one starts from the cost left by the previous one, so a saving is never counted twice: model downgrade, routing, prompt caching, batch pricing, then the Meterline committed discount.
          </p>
        </div>
      </div>

      <p className="mt-4 text-sm leading-6 text-[#9aa39d]">
        Not counted here: response caching (reusing a stored answer for a repeated question), output-token limits (capping how long answers can be) and limits on how many retrieved document chunks you send. Teams we spoke to use these, and they can lower your bill further.
      </p>

      <div className="mt-6 space-y-4">
        <h4 className="text-sm font-semibold text-[#f4f7f5]">
          Workload assumptions and why each model was recommended
        </h4>
        {report.lines.map((item, index) => (
          <div
            key={item.line.id}
            className="rounded-xl border border-white/10 bg-[#0e1211] p-4"
          >
            <p className="text-sm font-semibold text-[#f4f7f5]">
              Line {index + 1}: {TASK_LABEL[item.line.task]}
            </p>
            <ul className="mt-2 grid gap-1 text-sm text-[#c5cdc8] sm:grid-cols-2">
              <li>
                Current model: {item.currentModel.provider} {item.currentModel.name}
              </li>
              <li>
                {item.line.requestsPerMonth.toLocaleString("en-US")} requests / month
              </li>
              <li>{item.line.inputTokens.toLocaleString("en-US")} input tokens</li>
              <li>{item.line.outputTokens.toLocaleString("en-US")} output tokens</li>
              <li>Quality: {QUALITY_LABEL[item.line.quality]}</li>
              <li>
                Repeated prefix {Math.round(item.line.repeatedPrefixShare * 100)}% · batch-eligible{" "}
                {Math.round(item.line.batchableShare * 100)}%
              </li>
            </ul>
            <p className="mt-3 text-sm leading-6 text-[#e8eeea]">{item.reason}</p>
            <ul className="mt-3 space-y-2">
              {item.options.map((o) => (
                <li key={o.model.id} className="text-sm leading-6 text-[#b7c0bb]">
                  <span className="font-medium text-[#e8eeea]">
                    {o.model.provider} {o.model.name}:
                  </span>{" "}
                  {o.tradeOff}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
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
      <section id="results" aria-labelledby="results-heading" className={`${cardClass} p-6`}>
        <h2 id="results-heading" className="text-xl font-semibold text-[#f4f7f5]">
          Your report
        </h2>
        <p className="mt-2 text-sm text-[#c5cdc8]">
          Enter at least one line with a request count and token counts to see your savings.
        </p>
      </section>
    );
  }

  return (
    <section id="results" aria-labelledby="results-heading" className="rise space-y-6">
      <div>
        <p className="text-[11px] font-medium tracking-[0.16em] text-emerald-300/90">
          COST REPORT
        </p>
        <h2 id="results-heading" className="mt-1 text-2xl font-semibold tracking-tight text-[#f4f7f5]">
          {isOwner ? "Your report" : "Shared LLM cost report"}
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={isOwner ? "Current monthly" : "Spends now"}
          value={money(report.currentMonthly)}
          sub="What this workload costs today"
          icon={<CircleDollarSign className="h-4 w-4" aria-hidden="true" />}
        />
        <StatCard
          label="Optimized monthly"
          value={money(report.optimisedMonthly)}
          sub="After the recommended setup"
          icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
        />
        <StatCard
          label="Monthly savings"
          value={money(report.monthlySavings)}
          sub={percent(report.savingsRate) + " of current spend"}
          icon={<TrendingDown className="h-4 w-4" aria-hidden="true" />}
          accent
        />
        <StatCard
          label="Annual savings"
          value={money(report.annualSavings)}
          sub={money(report.monthlySavings) + " each month, times 12"}
          icon={<TrendingDown className="h-4 w-4" aria-hidden="true" />}
          accent
        />
      </div>

      <Comparison report={report} />

      {isOwner && report.verdict === "high" ? <MeterlineCallout report={report} /> : null}
      {isOwner && report.verdict === "low" ? <EfficientCallout report={report} /> : null}

      <div className={`${cardClass} p-6`}>
        <h3 className="text-lg font-semibold text-[#f4f7f5]">Where the savings come from</h3>
        <p className="mb-2 text-sm text-[#9aa39d]">
          Monthly savings by lever, across all lines. Each lever is counted once.
        </p>
        <LeverChart levers={report.levers} />
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-[#f4f7f5]">Recommended models</h3>
        {report.lines.map((item, i) => (
          <LineCard key={item.line.id} item={item} index={i} />
        ))}
      </div>

      <Explainability report={report} />

      {report.skipped > 0 ? (
        <p className="rounded-xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-sm text-amber-50">
          {report.skipped} line(s) were left out because their model could not be found.
        </p>
      ) : null}

      {isOwner ? (
        <SaveReport report={report} />
      ) : (
        <section className={`${cardClass} p-6`}>
          <h3 className="text-lg font-semibold text-[#f4f7f5]">Check your own LLM costs</h3>
          <p className="mt-1 text-sm text-[#c5cdc8]">
            This shared report shows models, volumes and savings only. It takes about a minute to run yours.
          </p>
          <Link href="/" className={`${primaryBtn} mt-4`}>
            Run your own report
          </Link>
        </section>
      )}
    </section>
  );
}
