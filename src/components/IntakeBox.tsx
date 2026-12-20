"use client";

import { useState } from "react";
import type { WorkloadLine } from "@/lib/engine";
import { MAX_INPUT_CHARS } from "@/lib/limits";

type Props = {
  onResult: (
    lines: WorkloadLine[],
    inferred: Record<string, string[]>,
    source?: string,
  ) => void;
};

function messageFor(status: number, code?: string): string {
  if (code === "daily_cap") {
    return "AI intake has reached its daily limit and is switched off until tomorrow (UTC). The form below works as normal.";
  }
  if (status === 413) {
    return `That description is too long (maximum ${MAX_INPUT_CHARS} characters). Shorten it or fill in the form below.`;
  }
  if (status === 429) {
    return "Too many requests from your connection. Please fill in the form below.";
  }
  if (status === 503) {
    return "AI intake is not available right now. Please fill in the form below.";
  }
  return "We could not read that description. Please fill in the form below.";
}

export function IntakeBox({ onResult }: Props) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit() {
    setMessage(null);
    const trimmed = text.trim();
    if (!trimmed) {
      setMessage("Describe your workload first, or fill in the form below.");
      return;
    }
    setBusy(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15_000);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !Array.isArray(data.lines)) {
        setMessage(messageFor(res.status, data?.error));
        return;
      }
      onResult(data.lines as WorkloadLine[], data.inferred ?? {});
    } catch {
      setMessage(
        "The AI took too long or could not be reached. Please fill in the form below.",
      );
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  }

  return (
    <div>
      <label htmlFor="intake-text" className="mb-1 block text-sm font-medium">
        Describe your workload in your own words
      </label>
      <textarea
        id="intake-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={MAX_INPUT_CHARS}
        rows={4}
        placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
        className="w-full rounded-md border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100"
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={busy}
          className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {busy ? "Reading..." : "Fill the form for me"}
        </button>
        <span className="text-xs text-neutral-600 dark:text-neutral-400">
          {text.length}/{MAX_INPUT_CHARS} characters. Do not paste secrets or
          customer data.
        </span>
      </div>
      <p role="status" aria-live="polite" className="mt-2 text-sm">
        {message}
      </p>
    </div>
  );
}