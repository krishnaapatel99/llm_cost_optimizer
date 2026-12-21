"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import type { WorkloadLine } from "@/lib/engine";
import { MAX_INPUT_CHARS } from "@/lib/limits";
import { fieldClass, mutedText, primaryBtn } from "@/components/styles";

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
      <label htmlFor="intake-text" className="mb-1 block text-sm font-medium text-[#e8eeea]">
        Describe your workload in your own words
      </label>
      <p className={`mb-3 ${mutedText}`}>
        Mention models, monthly volume, and any jobs that can wait. You review every field before a cost is shown.
      </p>
      <textarea
        id="intake-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={MAX_INPUT_CHARS}
        rows={4}
        placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
        className={`${fieldClass} min-h-28 resize-y py-2.5`}
      />
      {busy ? (
        <div className="mt-3 space-y-2" aria-hidden="true">
          <div className="h-3 w-2/3 animate-pulse rounded bg-white/10" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-white/10" />
          <div className="h-10 animate-pulse rounded-lg bg-white/5" />
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={busy}
          aria-busy={busy}
          className={primaryBtn}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {busy ? "Reading..." : "Fill the form for me"}
        </button>
        <span className="text-xs text-[#8d9891]">
          {text.length}/{MAX_INPUT_CHARS} characters. Do not paste secrets or customer data.
        </span>
      </div>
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
