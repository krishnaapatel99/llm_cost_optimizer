"use client";

import { useState } from "react";

export function PriceAlertForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const website = String(new FormData(e.currentTarget).get("website") ?? "");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "price_alert", email, website }),
      });
      setMessage(
        res.ok
          ? "Done. We will email you when prices drop for your stack."
          : res.status === 429
            ? "Too many sign-ups from your connection. Try again later."
            : "That did not work. Check the address and try again.",
      );
    } catch {
      setMessage("We could not reach the server. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="price-drop-email" className="sr-only">
          Email address
        </label>
        <input
          id="price-drop-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="w-full rounded-md border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900"
        />
        <input
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ position: "absolute", left: "-9999px" }}
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-amber-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          Tell me when prices drop
        </button>
      </div>
      <p role="status" aria-live="polite" className="mt-2 text-sm">
        {message}
      </p>
    </form>
  );
}