"use client";

import { useState, type ChangeEvent } from "react";
import type { WorkloadLine } from "@/lib/engine";
import { importUsageCsv, MAX_CSV_BYTES } from "@/lib/csvImport";

type Props = {
  onResult: (
    lines: WorkloadLine[],
    inferred: Record<string, string[]>,
    source?: string,
  ) => void;
};

export function CsvImport({ onResult }: Props) {
  const [message, setMessage] = useState<string | null>(null);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_CSV_BYTES) {
      setMessage("That file is too large (maximum 1 MB).");
      return;
    }
    const result = importUsageCsv(await file.text());
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    setMessage(null);
    onResult(result.lines, result.inferred, "usage file");
  }

  return (
    <div className="mt-4">
      <label htmlFor="csv-file" className="mb-1 block text-sm font-medium">
        Or import a usage CSV (OpenAI or Anthropic console export)
      </label>
      <input
        id="csv-file"
        type="file"
        accept=".csv,text/csv"
        onChange={onFile}
        className="text-sm"
      />
      <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
        The file is read in your browser and never uploaded.
      </p>
      <p role="status" aria-live="polite" className="mt-1 text-sm">
        {message}
      </p>
    </div>
  );
}