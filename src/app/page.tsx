"use client";

import { MODELS } from "@/data/model";
import {
  analyzeLine,
  type LineResult,
  type Quality,
  type TaskType,
  type WorkloadLine,
} from "@/lib/engine";
import { usePersistentState } from "@/lib/usePersistentState";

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

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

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

const inputClass =
  "w-full rounded-md border border-gray-400 bg-transparent px-3 py-2 text-sm";

function NumberField(props: {
  id: string;
  label: string;
  value: number;
  onChange: (n: number) => void;
  max?: number;
  suffix?: string;
}) {
  const { id, label, value, onChange, max, suffix } = props;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
        {suffix ? ` (${suffix})` : ""}
      </label>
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
        className={inputClass}
      />
    </div>
  );
}

function safeAnalyze(line: WorkloadLine): LineResult | null {
  try {
    return analyzeLine(line);
  } catch {
    return null;
  }
}

export default function Home() {
  const [lines, setLines] = usePersistentState<WorkloadLine[]>("workload", [
    blankLine("line-1"),
  ]);

  const update = (id: string, patch: Partial<WorkloadLine>) =>
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const addLine = () =>
    setLines((prev) => [...prev, blankLine(`line-${Date.now()}`)]);

  const removeLine = (id: string) =>
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <h1 className="text-2xl font-bold">LLM cost optimizer</h1>
      <p className="text-sm">
        Add one line for each part of your app that calls an LLM API.
      </p>

      {lines.map((line, index) => {
        const result = safeAnalyze(line);
        const recommended = result
          ? MODELS.find((m) => m.id === result.recommendedModelId)
          : undefined;
        const currentModel = MODELS.find((m) => m.id === line.modelId);

        return (
          <section
            key={line.id}
            aria-label={`Workload line ${index + 1}`}
            className="space-y-4 rounded-lg border border-gray-400 p-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Line {index + 1}</h2>
              <button
                type="button"
                onClick={() => removeLine(line.id)}
                disabled={lines.length === 1}
                className="rounded-md border border-gray-400 px-3 py-1 text-sm disabled:opacity-40"
              >
                Remove
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`${line.id}-model`}
                  className="mb-1 block text-sm font-medium"
                >
                  Current provider and model
                </label>
                <select
                  id={`${line.id}-model`}
                  value={line.modelId}
                  onChange={(e) => update(line.id, { modelId: e.target.value })}
                  className={inputClass}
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
                </select>
              </div>

              <NumberField
                id={`${line.id}-requests`}
                label="Requests per month"
                value={line.requestsPerMonth}
                onChange={(n) => update(line.id, { requestsPerMonth: n })}
              />
              <NumberField
                id={`${line.id}-input`}
                label="Average input tokens per request"
                value={line.inputTokens}
                onChange={(n) => update(line.id, { inputTokens: n })}
              />
              <NumberField
                id={`${line.id}-output`}
                label="Average output tokens per request"
                value={line.outputTokens}
                onChange={(n) => update(line.id, { outputTokens: n })}
              />

              <div>
                <label
                  htmlFor={`${line.id}-task`}
                  className="mb-1 block text-sm font-medium"
                >
                  Task type
                </label>
                <select
                  id={`${line.id}-task`}
                  value={line.task}
                  onChange={(e) =>
                    update(line.id, { task: e.target.value as TaskType })
                  }
                  className={inputClass}
                >
                  {TASKS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor={`${line.id}-quality`}
                  className="mb-1 block text-sm font-medium"
                >
                  Quality requirement
                </label>
                <select
                  id={`${line.id}-quality`}
                  value={line.quality}
                  onChange={(e) =>
                    update(line.id, { quality: e.target.value as Quality })
                  }
                  className={inputClass}
                >
                  {QUALITIES.map((q) => (
                    <option key={q.value} value={q.value}>
                      {q.label}
                    </option>
                  ))}
                </select>
              </div>

              <NumberField
                id={`${line.id}-prefix`}
                label="Input that is a repeated prefix"
                suffix="%"
                max={100}
                value={Math.round(line.repeatedPrefixShare * 100)}
                onChange={(n) => update(line.id, { repeatedPrefixShare: n / 100 })}
              />
              <NumberField
                id={`${line.id}-batch`}
                label="Requests that can wait up to 24 hours"
                suffix="%"
                max={100}
                value={Math.round(line.batchableShare * 100)}
                onChange={(n) => update(line.id, { batchableShare: n / 100 })}
              />
            </div>

            {/* Temporary output so you can see the engine working. */}
            <div
              className="rounded-md bg-gray-500/10 p-3 text-sm"
              aria-live="polite"
            >
              {result ? (
                <>
                  <p>
                    Now: <strong>{money(result.currentCost)}</strong> on{" "}
                    {currentModel?.name} → After: {" "}
                    <strong>{money(result.finalCost)}</strong> on{" "}
                    {recommended?.name}
                  </p>
                  <p className="mt-1">
                    Downgrade {money(result.levers.downgrade)} · Routing{" "}
                    {money(result.levers.routing)} · Caching{" "}
                    {money(result.levers.caching)} · Batch{" "}
                    {money(result.levers.batch)} · Meterline{" "}
                    {money(result.levers.committed)}
                  </p>
                </>
              ) : (
                <p>Pick a model to see the numbers.</p>
              )}
            </div>
          </section>
        );
      })}

      <button
        type="button"
        onClick={addLine}
        className="rounded-md border border-gray-400 px-4 py-2 text-sm font-medium"
      >
        Add another line
      </button>
    </main>
  );
}