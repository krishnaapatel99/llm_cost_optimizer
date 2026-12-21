"use client";

import { useMemo, useState, type ReactNode } from "react";
import { IntakeBox } from "@/components/IntakeBox";
import { Results } from "@/components/Results";
import { MODELS } from "@/data/model";
import type { Quality, TaskType, WorkloadLine } from "@/lib/engine";
import { buildReport } from "@/lib/report";
import { usePersistentState } from "@/lib/usePersistentState";
import { CsvImport } from "@/components/CsvImport";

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

const FIELD =
  "w-full rounded-md border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100";

function FieldLabel(props: { htmlFor: string; text: string; inferred: boolean }) {
  return (
    <label
      htmlFor={props.htmlFor}
      className="mb-1 flex items-center gap-2 text-sm font-medium"
    >
      {props.text}
      {props.inferred ? (
        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-900">
          inferred
        </span>
      ) : null}
    </label>
  );
}

function NumberField(props: {
  id: string;
  label: string;
  value: number;
  onChange: (n: number) => void;
  inferred: boolean;
  max?: number;
}) {
  const { id, label, value, onChange, inferred, max } = props;
  return (
    <div>
      <FieldLabel htmlFor={id} text={label} inferred={inferred} />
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
        className={`${FIELD}${inferred ? " ring-2 ring-amber-500" : ""}`}
      />
    </div>
  );
}

function SelectField(props: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  inferred: boolean;
  children: ReactNode;
}) {
  const { id, label, value, onChange, inferred, children } = props;
  return (
    <div>
      <FieldLabel htmlFor={id} text={label} inferred={inferred} />
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${FIELD}${inferred ? " ring-2 ring-amber-500" : ""}`}
      >
        {children}
      </select>
    </div>
  );
}

export default function Home() {
  const [lines, setLines] = usePersistentState<WorkloadLine[]>(
    "workload",
    INITIAL_LINES,
  );
  const [inferred, setInferred] = usePersistentState<Record<string, string[]>>(
    "workload-inferred",
    INITIAL_INFERRED,
  );
  const [calculated, setCalculated] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);

  const report = useMemo(
    () => (calculated ? buildReport(lines) : null),
    [calculated, lines],
  );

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

  const addLine = () =>
    setLines((prev) => [...prev, blankLine(`line-${Date.now()}`)]);

  const removeLine = (id: string) =>
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));

  const applyIntake = (
    newLines: WorkloadLine[],
    newInferred: Record<string, string[]>,
    source = "description",
  ) => {
    setLines(newLines);
    setInferred(newInferred);
    setCalculated(false); // the user reviews the fields before any cost is shown
    setAiNote(
      `We filled in ${newLines.length} line(s) from your ${source}. Fields marked "inferred" were estimated, so please check and edit them, then press Calculate.`,
    );
  };

  const calculate = () => {
    setCalculated(true);
    setTimeout(
      () =>
        document
          .getElementById("results")
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      50,
    );
  };

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Find out how much you overpay for LLM APIs
        </h1>
        <p className="text-neutral-700 dark:text-neutral-300">
          Describe your workload, get a cost breakdown and the cheaper models
          that would still do the job. No login needed.
        </p>
      </header>

      <section
        aria-labelledby="intake-heading"
        className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
      >
        <h2 id="intake-heading" className="mb-3 text-lg font-semibold">
          Start with plain English (optional)
        </h2>
        <IntakeBox onResult={applyIntake} />
        <CsvImport onResult={applyIntake} />
      </section>

      {aiNote ? (
        <p
          role="status"
          className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
        >
          {aiNote}
        </p>
      ) : null}

      <section aria-labelledby="form-heading" className="space-y-4">
        <h2 id="form-heading" className="text-lg font-semibold">
          Your workload
        </h2>
        <p className="text-sm text-neutral-700 dark:text-neutral-300">
          Add one line for each part of your app that calls an LLM API.
        </p>

        {lines.map((line, index) => (
          <section
            key={line.id}
            aria-label={`Workload line ${index + 1}`}
            className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Line {index + 1}</h3>
              <button
                type="button"
                onClick={() => removeLine(line.id)}
                disabled={lines.length === 1}
                className="rounded-md border border-neutral-400 px-3 py-1 text-sm disabled:opacity-40"
              >
                Remove
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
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

              <NumberField
                id={`${line.id}-requests`}
                label="Requests per month (if your traffic is seasonal, use your busiest month's traffic)"
                value={line.requestsPerMonth}
                onChange={(n) => update(line.id, { requestsPerMonth: n })}
                inferred={isInferred(line.id, "requestsPerMonth")}
              />
              <NumberField
                id={`${line.id}-input`}
                label="Average input tokens per request"
                value={line.inputTokens}
                onChange={(n) => update(line.id, { inputTokens: n })}
                inferred={isInferred(line.id, "inputTokens")}
              />
              <NumberField
                id={`${line.id}-output`}
                label="Average output tokens per request"
                value={line.outputTokens}
                onChange={(n) => update(line.id, { outputTokens: n })}
                inferred={isInferred(line.id, "outputTokens")}
              />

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
                label="Input that is a repeated prefix (%)"
                max={100}
                value={Math.round(line.repeatedPrefixShare * 100)}
                onChange={(n) => update(line.id, { repeatedPrefixShare: n / 100 })}
                inferred={isInferred(line.id, "repeatedPrefixShare")}
              />
              <NumberField
                id={`${line.id}-batch`}
                label="Requests that can wait up to 24 hours (%)"
                max={100}
                value={Math.round(line.batchableShare * 100)}
                onChange={(n) => update(line.id, { batchableShare: n / 100 })}
                inferred={isInferred(line.id, "batchableShare")}
              />
            </div>
          </section>
        ))}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={addLine}
            className="rounded-md border border-neutral-400 px-4 py-2 text-sm font-medium"
          >
            Add another line
          </button>
          <button
            type="button"
            onClick={calculate}
            className="rounded-md bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Calculate my savings
          </button>
        </div>
      </section>

      {report ? <Results report={report} /> : null}
    </main>
  );
}