"use client";

import { useState, type ChangeEvent, type DragEvent } from "react";
import { Upload } from "lucide-react";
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
  const [over, setOver] = useState(false);

  async function read(file: File) {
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

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await read(file);
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void read(file);
  }

  return (
    <div className="mt-6 border-t border-white/10 pt-6">
      <p className="mb-1 text-sm font-medium text-[#e8eeea]">
        Or import a usage CSV
      </p>
      <p className="mb-3 text-xs text-[#8d9891]">
        OpenAI or Anthropic console export. The file is read in your browser and never uploaded.
      </p>
      <label
        htmlFor="csv-file"
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center transition ${
          over
            ? "border-emerald-400/70 bg-emerald-400/10"
            : "border-white/15 bg-[#0e1211] hover:border-white/30 hover:bg-white/[0.03]"
        }`}
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-300">
          <Upload className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="text-sm font-medium text-[#e8eeea]">
          Drop a CSV here, or click to browse
        </span>
        <span className="text-xs text-[#8d9891]">.csv, up to 1 MB</span>
        <input
          id="csv-file"
          type="file"
          accept=".csv,text/csv"
          onChange={onFile}
          className="sr-only"
        />
      </label>
      {message ? (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-sm text-amber-100"
        >
          {message}
        </p>
      ) : (
        <p role="status" aria-live="polite" className="sr-only" />
      )}
    </div>
  );
}
