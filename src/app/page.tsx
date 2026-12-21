"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowRight,
  FileSpreadsheet,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { IntakeBox } from "@/components/IntakeBox";
import { Results } from "@/components/Results";
import { SpendChart } from "@/components/SpendChart";
import { MODELS } from "@/data/model";
import type { Quality, TaskType, WorkloadLine } from "@/lib/engine";
import { buildReport } from "@/lib/report";
import { usePersistentState } from "@/lib/usePersistentState";
import { CsvImport } from "@/components/CsvImport";
import { cardClass, controlClass, ghostBtn, primaryBtn } from "@/components/styles";

const TASKS: { value: TaskType; label: string }[] = [
  { value: "chat", label: "Chat" },
  { value: "classification", label: "Classification / extraction" },
  { value: "summarisation", label: "Summarisation" },
  { value: "code", label: "Code generation" },
  { value: "rag", label: "RAG / Q&A" },
  { value: "agentic", label: "Agentic / multi-step" },
];

const QUALITIES: { value: Quality; label: string }[] = [
  { value: "frontier", label: "Must stay frontier" },
  { value: "good_enough", label: "Good enough is fine" },
  { value: "cheapest", label: "Cheapest that works" },
];

const PROVIDERS = Array.from(new Set(MODELS.map((m) => m.provider)));

function blankLine(id: string): WorkloadLine {
  return {
    id,
    modelId: MODELS[0].id,
    requestsPerMonth: 10000,
    inputTokens: 1000,
    outputTokens: 300,
    task: "chat",
    quality: "good_enough",
    repeatedPrefixShare: 0,
    batchableShare: 0,
  };
}

const INITIAL_LINES: WorkloadLine[] = [blankLine("line-1")];
const INITIAL_INFERRED: Record<string, string[]> = {};

function FieldLabel(props: { htmlFor: string; text: string; inferred: boolean }) {
  return (
    <label htmlFor={props.htmlFor} className="mb-1.5 flex items-center gap-2 text-sm font-medium text-[#e8eeea]">
      {props.text}
      {props.inferred ? (
        <span className="rounded-full bg-amber-300/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200 ring-1 ring-amber-300/30">
          inferred
        </span>
      ) : null}
    </label>
  );
}

function NumberField(props: {
  id: string;
  label: string;
  hint?: string;
  value: number;
  onChange: (n: number) => void;
  inferred: boolean;
  max?: number;
}) {
  const { id, label, hint, value, onChange, inferred, max } = props;
  return (
    <div>
      <FieldLabel htmlFor={id} text={label} inferred={inferred} />
      {hint ? <p className="mb-1.5 text-xs text-[#8d9891]">{hint}</p> : null}
      <input
        id={id}
        type="number"
        min={0}
        max={max}
        value={value}
        onChange={(e) => {
          const n = e.target.value === "" ? 0 : Number(e.target.value);
          const safe = Number.isFinite(n) ? Math.max(0, n) : 0;
          onChange(max !== undefined ? Math.min(max, safe) : safe);
        }}
        className={`${controlClass}${inferred ? " ring-2 ring-amber-400/80" : ""}`}
      />
    </div>
  );
}

function SelectField(props: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  inferred: boolean;
  children: ReactNode;
}) {
  const { id, label, hint, value, onChange, inferred, children } = props;
  return (
    <div>
      <FieldLabel htmlFor={id} text={label} inferred={inferred} />
      {hint ? <p className="mb-1.5 text-xs text-[#8d9891]">{hint}</p> : null}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${controlClass}${inferred ? " ring-2 ring-amber-400/80" : ""}`}
      >
        {children}
      </select>
    </div>
  );
}

function Group(props: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.14em] text-emerald-300/90">
          {props.title}
        </p>
        <p className="mt-1 text-xs text-[#8d9891]">{props.text}</p>
      </div>
      {props.children}
    </div>
  );
}

export default function Home() {
  const [lines, setLines] = usePersistentState<WorkloadLine[]>("workload", INITIAL_LINES);
  const [inferred, setInferred] = usePersistentState<Record<string, string[]>>(
    "workload-inferred",
    INITIAL_INFERRED,
  );
  const [calculated, setCalculated] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);

  const report = useMemo(() => (calculated ? buildReport(lines) : null), [calculated, lines]);

  const isInferred = (lineId: string, field: keyof WorkloadLine) =>
    inferred[lineId]?.includes(field) ?? false;

  const update = (id: string, patch: Partial<WorkloadLine>) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    setInferred((prev) => {
      const current = prev[id];
      if (!current) return prev;
      return { ...prev, [id]: current.filter((f) => !(f in patch)) };
    });
  };

  const addLine = () => setLines((prev) => [...prev, blankLine(`line-${Date.now()}`)]);

  const removeLine = (id: string) =>
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));

  const applyIntake = (
    newLines: WorkloadLine[],
    newInferred: Record<string, string[]>,
    source = "description",
  ) => {
    setLines(newLines);
    setInferred(newInferred);
    setCalculated(false);
    setAiNote(
      `We filled in ${newLines.length} line(s) from your ${source}. Fields marked "inferred" were estimated, so please check and edit them, then press Calculate.`,
    );
  };

  const calculate = () => {
    setCalculated(true);
    setTimeout(
      () =>
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      50,
    );
  };

  return (
    <main className="mx-auto max-w-6xl space-y-16 px-4 py-10 sm:px-6 sm:py-14">
      <section className="rise grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="inline-flex items-center rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-emerald-200">
            LLM COST OPTIMIZER
          </p>
          <h1 className="mt-5 max-w-xl text-4xl font-semibold tracking-tight text-[#f7faf8] sm:text-5xl sm:leading-[1.08]">
            Stop overpaying for LLM APIs.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-[#b7c0bb] sm:text-lg">
            Find cheaper models, optimize your workloads, and understand exactly where your LLM budget goes.
          </p>
          <p className="mt-4 text-sm font-medium tracking-wide text-emerald-200">
            Understand. Optimize. Save.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#workload" className={primaryBtn}>
              Analyze your costs
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="#how-it-works" className={ghostBtn}>
              How Meterline works
            </a>
          </div>
        </div>
        <SpendChart />
      </section>

      <section id="how-it-works" aria-labelledby="how-heading" className="scroll-mt-24">
        <h2 id="how-heading" className="text-2xl font-semibold tracking-tight text-[#f4f7f5]">
          How it works
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9aa39d]">
          Costs and recommendations are calculated in code. The model only turns a description into form fields, and you review those fields first.
        </p>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["01", "Describe the workload", "Use plain English, a usage CSV, or the form. One line per part of the product that calls a model."],
            ["02", "Review the fields", "Anything estimated is marked inferred. Edit it before a number is shown."],
            ["03", "Read the breakdown", "See the current bill, a cheaper setup that still meets your quality bar, and the lever behind each dollar."],
          ].map(([step, title, text]) => (
            <li key={step} className={`${cardClass} p-5`}>
              <p className="text-xs font-semibold tracking-[0.14em] text-emerald-300">{step}</p>
              <h3 className="mt-3 text-base font-semibold text-[#f4f7f5]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#9aa39d]">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="features" aria-labelledby="features-heading" className="scroll-mt-24">
        <h2 id="features-heading" className="text-2xl font-semibold tracking-tight text-[#f4f7f5]">
          Features
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {(
            [
              [Sparkles, "Plain-English intake", "Describe a support bot or a nightly job. The form fills in, and you stay in control of every assumption."],
              [FileSpreadsheet, "Usage CSV import", "Bring an OpenAI or Anthropic console export. The file stays in the browser and is never uploaded."],
              [Layers, "Shareable cost report", "Compare models, see the trade-off on each one, and send a link that shows volumes and savings only."],
            ] as [LucideIcon, string, string][]
          ).map(([Icon, title, text]) => (
            <article key={title} className={`${cardClass} p-5`}>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-[#f4f7f5]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#9aa39d]">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="workload" aria-labelledby="intake-heading" className="scroll-mt-24 space-y-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-emerald-300/90">
            WORKLOAD
          </p>
          <h2 id="intake-heading" className="mt-1 text-2xl font-semibold tracking-tight text-[#f4f7f5]">
            Configure the spend you want to inspect
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9aa39d]">
            Start from a description or a CSV, then confirm each workload line. No login needed.
          </p>
        </div>

        <div className={`${cardClass} p-6`}>
          <IntakeBox onResult={applyIntake} />
          <CsvImport onResult={applyIntake} />
        </div>

        {aiNote ? (
          <p
            role="status"
            className="rounded-xl border border-amber-300/30 bg-amber-300/10 p-4 text-sm text-amber-50"
          >
            {aiNote}
          </p>
        ) : null}

        <div className="space-y-4">
          <div>
            <h3 id="form-heading" className="text-lg font-semibold text-[#f4f7f5]">
              Your workload
            </h3>
            <p className="mt-1 text-sm text-[#9aa39d]">
              Add one line for each part of your app that calls an LLM API.
            </p>
          </div>

          {lines.map((line, index) => (
            <section
              key={line.id}
              aria-label={`Workload line ${index + 1}`}
              className={`${cardClass} space-y-6 p-6`}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-[#f4f7f5]">Line {index + 1}</h3>
                <button
                  type="button"
                  onClick={() => removeLine(line.id)}
                  disabled={lines.length === 1}
                  className={ghostBtn}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Remove
                </button>
              </div>

              <Group
                title="MODEL"
                text="The provider and model this part of the app calls today."
              >
                <SelectField
                  id={`${line.id}-model`}
                  label="Current provider and model"
                  value={line.modelId}
                  onChange={(v) => update(line.id, { modelId: v })}
                  inferred={isInferred(line.id, "modelId")}
                >
                  {PROVIDERS.map((p) => (
                    <optgroup key={p} label={p}>
                      {MODELS.filter((m) => m.provider === p).map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </SelectField>
              </Group>

              <Group
                title="VOLUME"
                text="Use an average request, and your busiest month if traffic is seasonal."
              >
                <div className="grid gap-4 sm:grid-cols-3">
                  <NumberField
                    id={`${line.id}-requests`}
                    label="Requests per month"
                    hint="If traffic is seasonal, use your busiest month."
                    value={line.requestsPerMonth}
                    onChange={(n) => update(line.id, { requestsPerMonth: n })}
                    inferred={isInferred(line.id, "requestsPerMonth")}
                  />
                  <NumberField
                    id={`${line.id}-input`}
                    label="Input tokens"
                    hint="Average input tokens per request."
                    value={line.inputTokens}
                    onChange={(n) => update(line.id, { inputTokens: n })}
                    inferred={isInferred(line.id, "inputTokens")}
                  />
                  <NumberField
                    id={`${line.id}-output`}
                    label="Output tokens"
                    hint="Average output tokens per request."
                    value={line.outputTokens}
                    onChange={(n) => update(line.id, { outputTokens: n })}
                    inferred={isInferred(line.id, "outputTokens")}
                  />
                </div>
              </Group>

              <Group
                title="FIT AND LEVERS"
                text="Quality sets which models are allowed. Prefix and batch shares unlock caching and batch pricing."
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectField
                    id={`${line.id}-task`}
                    label="Task type"
                    value={line.task}
                    onChange={(v) => update(line.id, { task: v as TaskType })}
                    inferred={isInferred(line.id, "task")}
                  >
                    {TASKS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </SelectField>
                  <SelectField
                    id={`${line.id}-quality`}
                    label="Quality requirement"
                    value={line.quality}
                    onChange={(v) => update(line.id, { quality: v as Quality })}
                    inferred={isInferred(line.id, "quality")}
                  >
                    {QUALITIES.map((q) => (
                      <option key={q.value} value={q.value}>
                        {q.label}
                      </option>
                    ))}
                  </SelectField>
                  <NumberField
                    id={`${line.id}-prefix`}
                    label="Repeated prefix (%)"
                    hint="Share of input that repeats across requests."
                    max={100}
                    value={Math.round(line.repeatedPrefixShare * 100)}
                    onChange={(n) => update(line.id, { repeatedPrefixShare: n / 100 })}
                    inferred={isInferred(line.id, "repeatedPrefixShare")}
                  />
                  <NumberField
                    id={`${line.id}-batch`}
                    label="Can wait 24 hours (%)"
                    hint="Share of requests eligible for batch pricing."
                    max={100}
                    value={Math.round(line.batchableShare * 100)}
                    onChange={(n) => update(line.id, { batchableShare: n / 100 })}
                    inferred={isInferred(line.id, "batchableShare")}
                  />
                </div>
              </Group>
            </section>
          ))}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={addLine} className={ghostBtn}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add another line
            </button>
            <button type="button" onClick={calculate} className={primaryBtn}>
              Calculate my savings
            </button>
          </div>
        </div>
      </section>

      {report ? <Results report={report} /> : null}
    </main>
  );
}
