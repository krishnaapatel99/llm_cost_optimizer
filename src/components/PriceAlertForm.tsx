"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { controlClass, primaryBtn } from "@/components/styles";

export function PriceAlertForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    setOk(false);
    const website = String(new FormData(e.currentTarget).get("website") ?? "");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "price_alert", email, website }),
      });
      const success = res.ok;
      setOk(success);
      setMessage(
        success
          ? "Done. We will email you when prices drop for your stack."
          : res.status === 429
            ? "Too many sign-ups from your connection. Try again later."
            : "That did not work. Check the address and try again.",
      );
    } catch {
      setOk(false);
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
          className={controlClass}
        />
        <input
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ position: "absolute", left: "-9999px" }}
        />
        <button type="submit" disabled={busy} className={primaryBtn}>
          <Bell className="h-4 w-4" aria-hidden="true" />
          {busy ? "Saving..." : "Tell me when prices drop"}
        </button>
      </div>
      {message ? (
        <p
          role="status"
          aria-live="polite"
          className={`mt-3 rounded-lg border px-3 py-2 text-sm ${
            ok
              ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-50"
              : "border-red-400/30 bg-red-400/10 text-red-100"
          }`}
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
