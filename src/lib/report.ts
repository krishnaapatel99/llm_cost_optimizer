import { MODELS, type Model, type Tier } from "../data/model";
import {
  analyzeLine,
  rankOptions,
  type LineResult,
  type Quality,
  type WorkloadLine,
} from "./engine";
import { money } from "./format";

export const HIGH_SAVINGS_MONTHLY = 1000;
export const LOW_SAVINGS_MONTHLY = 50;

export type Verdict = "high" | "medium" | "low";
export type LeverTotals = LineResult["levers"];

export type OptionView = {
  model: Model;
  finalCost: number;
  savings: number;
  isCurrent: boolean;
  tradeOff: string;
};

export type LineReport = {
  line: WorkloadLine;
  currentModel: Model;
  recommendedModel: Model;
  currentCost: number;
  finalCost: number;
  savings: number;
  reason: string;
  options: OptionView[];
  levers: LeverTotals;
};

export type Report = {
  lines: LineReport[];
  skipped: number;
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  savingsRate: number;
  levers: LeverTotals;
  verdict: Verdict;
  pricesCheckedOn: string;
};

const TIER_NAME: Record<Tier, string> = {
  1: "small",
  2: "mid-tier",
  3: "flagship",
};

const QUALITY_LABEL: Record<Quality, string> = {
  frontier: "must stay frontier",
  good_enough: "good enough is fine",
  cheapest: "cheapest that works",
};

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

function reasonFor(
  line: WorkloadLine,
  current: Model,
  rec: Model,
  result: LineResult,
): string {
  const total = result.currentCost - result.finalCost;
  if (total < 0.005) {
    return "No savings found here: this line is already on the cheapest option that meets your requirement.";
  }
  const extras: string[] = [];
  if (result.levers.routing > 0.005) {
    extras.push("routing easy requests to a small model");
  }
  if (result.levers.caching > 0.005) extras.push("prompt caching");
  if (result.levers.batch > 0.005) extras.push("batch pricing");
  extras.push("the Meterline committed discount");

  const lead =
    rec.id !== current.id
      ? `Switch to ${rec.name}, a ${TIER_NAME[rec.tier]} model that meets your "${QUALITY_LABEL[line.quality]}" requirement for this task`
      : `Stay on ${current.name}, since no cheaper model meets your requirement`;
  return `${lead}, then add ${joinList(extras)} to save ${money(total)} a month.`;
}

function tradeOffFor(m: Model, current: Model, line: WorkloadLine): string {
  if (m.id === current.id) {
    return "No migration work, but you keep paying this model's price.";
  }
  const notes: string[] = [];
  if (m.tier < current.tier) {
    notes.push(
      `Smaller ${TIER_NAME[m.tier]} model than today, so test it on your own prompts first.`,
    );
  } else if (m.tier === current.tier) {
    notes.push("Same size class as your current model at a lower price.");
  } else {
    notes.push("A more capable class than today and still cheaper.");
  }
  if (line.repeatedPrefixShare > 0 && m.cacheReadPer1M === null) {
    notes.push("No cache price listed, so caching savings are not counted.");
  }
  if (line.batchableShare > 0 && m.batchDiscount === null) {
    notes.push("No batch discount listed, so batch savings are not counted.");
  }
  return notes.join(" ");
}

export function buildReport(
  lines: WorkloadLine[],
  models: Model[] = MODELS,
): Report {
  const reports: LineReport[] = [];
  let skipped = 0;

  for (const line of lines) {
    try {
      const current = models.find((m) => m.id === line.modelId);
      if (!current) {
        skipped += 1;
        continue;
      }
      const result = analyzeLine(line, models);
      if (!Number.isFinite(result.currentCost) || !Number.isFinite(result.finalCost)) {
        skipped += 1;
        continue;
      }
      const recommended =
        models.find((m) => m.id === result.recommendedModelId) ?? current;

      const options: OptionView[] = rankOptions(line, models)
        .slice(0, 3)
        .flatMap((o) => {
          const model = models.find((m) => m.id === o.modelId);
          if (!model) return [];
          return [
            {
              model,
              finalCost: o.finalCost,
              savings: result.currentCost - o.finalCost,
              isCurrent: o.isCurrent,
              tradeOff: tradeOffFor(model, current, line),
            },
          ];
        });

      reports.push({
        line,
        currentModel: current,
        recommendedModel: recommended,
        currentCost: result.currentCost,
        finalCost: result.finalCost,
        savings: result.currentCost - result.finalCost,
        reason: reasonFor(line, current, recommended, result),
        options,
        levers: result.levers,
      });
    } catch {
      skipped += 1;
    }
  }

  const levers: LeverTotals = {
    downgrade: 0,
    routing: 0,
    caching: 0,
    batch: 0,
    committed: 0,
  };
  for (const r of reports) {
    const l = r.levers;
  
    levers.downgrade += l.downgrade;
    levers.routing += l.routing;
    levers.caching += l.caching;
    levers.batch += l.batch;
    levers.committed += l.committed;
  }

  const currentMonthly = reports.reduce((s, r) => s + r.currentCost, 0);
  const optimisedMonthly = reports.reduce((s, r) => s + r.finalCost, 0);
  const monthlySavings = currentMonthly - optimisedMonthly;
  const verdict: Verdict =
    monthlySavings >= HIGH_SAVINGS_MONTHLY
      ? "high"
      : monthlySavings < LOW_SAVINGS_MONTHLY
        ? "low"
        : "medium";

  return {
    lines: reports,
    skipped,
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsRate: currentMonthly > 0 ? monthlySavings / currentMonthly : 0,
    levers,
    verdict,
    pricesCheckedOn: models.reduce(
      (latest, m) => (m.checkedOn > latest ? m.checkedOn : latest),
      "",
    ),
  };
}