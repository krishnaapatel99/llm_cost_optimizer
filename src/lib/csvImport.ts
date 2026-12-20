import { MODELS, type Model, type Tier } from "../data/model";
import type { WorkloadLine } from "./engine";

export const MAX_CSV_BYTES = 1_000_000;
export const MAX_CSV_ROWS = 50_000;

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  const endRow = () => {
    row.push(cell);
    cell = "";
    if (row.some((x) => x.trim() !== "")) rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else inQuotes = false;
      } else cell += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      endRow();
    } else cell += c;
  }
  endRow();
  return rows;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

function findColumn(headers: string[], names: string[], avoid: string[] = []) {
  const h = headers.map(norm);
  const exact = h.findIndex((x) => names.includes(x));
  if (exact >= 0) return exact;
  return h.findIndex(
    (x) => names.some((n) => x.includes(n)) && !avoid.some((a) => x.includes(a)),
  );
}

const PROVIDERS: { test: RegExp; match: RegExp }[] = [
  { test: /gpt|^o\d|openai|chatgpt/, match: /openai/ },
  { test: /claude|haiku|sonnet|opus/, match: /anthropic/ },
  { test: /gemini/, match: /google/ },
  { test: /mistral|ministral|magistral|codestral/, match: /mistral/ },
  { test: /deepseek/, match: /deepseek/ },
  { test: /llama/, match: /groq|llama/ },
];

function guessTier(name: string): Tier {
  if (/nano|mini|haiku|lite|small|instant|\b[38]b\b/.test(name)) return 1;
  if (/sonnet|flash|medium|turbo/.test(name)) return 2;
  return 3;
}

// Maps a model name from a usage file to the closest model we price.
export function guessModel(name: string, models: Model[] = MODELS): Model | null {
  const n = name.toLowerCase();
  const provider = PROVIDERS.find((p) => p.test.test(n));
  if (!provider) return null;
  const pool = models.filter((m) =>
    provider.match.test(`${m.provider} ${m.name}`.toLowerCase()),
  );
  if (pool.length === 0) return null;
  const tier = guessTier(n);
  return (
    pool.find((m) => m.tier === tier) ??
    [...pool].sort(
      (a, b) => Math.abs(a.tier - tier) - Math.abs(b.tier - tier),
    )[0]
  );
}

export type CsvImportResult =
  | {
      ok: true;
      lines: WorkloadLine[];
      inferred: Record<string, string[]>;
      note: string;
    }
  | { ok: false; error: string };

export function importUsageCsv(
  text: string,
  models: Model[] = MODELS,
  makeId: () => string = () => globalThis.crypto.randomUUID(),
): CsvImportResult {
  const rows = parseCsv(text);
  if (rows.length < 2) return { ok: false, error: "The file has no data rows." };
  if (rows.length > MAX_CSV_ROWS) {
    return { ok: false, error: "The file has too many rows (maximum 50,000)." };
  }
  const [header, ...data] = rows;
  const iModel = findColumn(header, ["model", "modelname", "snapshotid"]);
  const iReq = findColumn(header, [
    "numrequests",
    "nummodelrequests",
    "requests",
    "requestcount",
    "apirequests",
  ]);
  const iIn = findColumn(
    header,
    ["inputtokens", "prompttokens", "contexttokens", "ncontexttokens", "tokensin"],
    ["cache"],
  );
  const iOut = findColumn(
    header,
    ["outputtokens", "completiontokens", "generatedtokens", "ngeneratedtokens", "tokensout"],
    ["cache"],
  );
  const iDate = findColumn(header, ["date", "day", "starttime", "startdate", "timestamp"]);
  if (iModel < 0 || iReq < 0 || iIn < 0 || iOut < 0) {
    return {
      ok: false,
      error:
        "We could not find model, request count, input token and output token columns. Use the plain-English box or fill the form by hand.",
    };
  }

  const totals = new Map<string, { req: number; inp: number; out: number }>();
  let minT = Infinity;
  let maxT = -Infinity;
  for (const r of data) {
    const model = (r[iModel] ?? "").trim();
    const req = Number(r[iReq]);
    const inp = Number(r[iIn]);
    const out = Number(r[iOut]);
    if (!model || ![req, inp, out].every(Number.isFinite) || req <= 0) continue;
    const t = totals.get(model) ?? { req: 0, inp: 0, out: 0 };
    t.req += req;
    t.inp += Math.max(0, inp);
    t.out += Math.max(0, out);
    totals.set(model, t);
    if (iDate >= 0) {
      const ts = Date.parse(r[iDate] ?? "");
      if (Number.isFinite(ts)) {
        minT = Math.min(minT, ts);
        maxT = Math.max(maxT, ts);
      }
    }
  }
  if (totals.size === 0) return { ok: false, error: "No usable rows were found." };

  const days = maxT >= minT ? Math.max(1, Math.round((maxT - minT) / 86_400_000) + 1) : 30;
  const factor = 30 / days;
  const fallback = models.find((m) => m.tier === 3) ?? models[0];

  const lines: WorkloadLine[] = [];
  const inferred: Record<string, string[]> = {};
  const top = [...totals.entries()].sort((a, b) => b[1].req - a[1].req).slice(0, 8);
  for (const [name, t] of top) {
    const id = makeId();
    lines.push({
      id,
      modelId: (guessModel(name, models) ?? fallback).id,
      requestsPerMonth: Math.round(t.req * factor),
      inputTokens: Math.round(t.inp / t.req),
      outputTokens: Math.round(t.out / t.req),
      task: "chat",
      quality: "good_enough",
      repeatedPrefixShare: 0,
      batchableShare: 0,
    });
    inferred[id] = ["modelId", "task", "quality", "repeatedPrefixShare", "batchableShare"];
  }
  return {
    ok: true,
    lines,
    inferred,
    note: `Imported ${lines.length} model(s) from ${days} day(s) of data, scaled to 30 days. Each model was matched to the closest one we price, and task type, quality and the two percentages are defaults. Please check them.`,
  };
}