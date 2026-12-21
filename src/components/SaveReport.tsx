"use client";

import { useState, type FormEvent } from "react";
import { Check, Copy, Link2, Mail, Shield } from "lucide-react";
import { money } from "@/lib/format";
import type { Report } from "@/lib/report";
import { cardClass, controlClass, ghostBtn, primaryBtn } from "@/components/styles";

const BANDS = [
  { value: "lt_100", label: "Under $100" },
  { value: "100_1k", label: "$100 to $1,000" },
  { value: "1k_10k", label: "$1,000 to $10,000" },
  { value: "10k_50k", label: "$10,000 to $50,000" },
  { value: "50k_plus", label: "Over $50,000" },
  { value: "unknown", label: "Not sure" },
];

export function SaveReport({ report }: { report: Report }) {
  const lines = report.lines.map((l) => l.line);
  const signature = JSON.stringify(lines);

  const [saved, setSaved] = useState<{ id: string; signature: string } | null>(null);
  const reportId = saved && saved.signature === signature ? saved.id : null;

  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [band, setBand] = useState("");
  const [wantsCall, setWantsCall] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ emailSent: boolean } | null>(null);
  const [copied, setCopied] = useState(false);

  const link =
    reportId && typeof window !== "undefined"
      ? `${window.location.origin}/r/${reportId}`
      : null;

  async function ensureReport(): Promise<string | null> {
    if (reportId) return reportId;
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.id) {
      setError(
        res.status === 429
          ? "Too many reports from your connection. Please try again later."
          : "We could not save the report. Please try again.",
      );
      return null;
    }
    setSaved({ id: data.id, signature });
    return data.id as string;
  }

  async function createLink() {
    setError(null);
    setBusy(true);
    try {
      await ensureReport();
    } catch {
      setError("We could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const website = String(new FormData(e.currentTarget).get("website") ?? "");
    setError(null);
    setBusy(true);
    try {
      const id = await ensureReport();
      if (!id) return;
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "report",
          reportId: id,
          email,
          company: company || undefined,
          role: role || undefined,
          spendBand: band || undefined,
          wantsCall,
          website,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(
          res.status === 429
            ? "Too many sign-ups from your connection. Please try again later."
            : "That did not work. Check your email address and try again.",
        );
        return;
      }
      setDone({ emailSent: Boolean(data?.emailSent) });
    } catch {
      setError("We could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const tweet =
    link &&
    `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      report.verdict === "low"
        ? "I checked my LLM API setup and it is already efficient."
        : `I could save ${money(report.annualSavings)} a year on LLM APIs.`,
    )}&url=${encodeURIComponent(link)}`;

  return (
    <section id="save-report" aria-labelledby="save-heading" className={`${cardClass} space-y-6 p-6`}>
      <div>
        <p className="text-[11px] font-medium tracking-[0.16em] text-emerald-300/90">
          LAST STEP
        </p>
        <h3 id="save-heading" className="mt-1 text-lg font-semibold text-[#f4f7f5]">
          Save or share this report
        </h3>
        <p className="mt-1 text-sm text-[#9aa39d]">
          Keep the numbers, or send them to someone who owns the LLM budget.
        </p>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#0e1211] p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#f4f7f5]">
          <Link2 className="h-4 w-4 text-emerald-300" aria-hidden="true" />
          Shareable link
        </div>
        {link ? (
          <>
            <label htmlFor="share-link" className="sr-only">
              Public link
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input id="share-link" readOnly value={link} className={controlClass} />
              <button type="button" onClick={copy} className={ghostBtn}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied" : "Copy link"}
              </button>
              <a
                href={tweet ?? "#"}
                target="_blank"
                rel="noopener noreferrer"
                className={ghostBtn}
              >
                Share on X
              </a>
            </div>
            <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-[#8d9891]">
              <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Anyone with the link sees your models, volumes and savings. Your email and company are never shown.
            </p>
          </>
        ) : (
          <button type="button" onClick={createLink} disabled={busy} className={ghostBtn}>
            {busy ? "Creating link..." : "Create a shareable link"}
          </button>
        )}
      </div>

      {done ? (
        <p
          role="status"
          className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-50"
        >
          {done.emailSent
            ? "Saved. We emailed you the link to this report."
            : "Saved. We could not send the email right now, so use the public link above to come back to this report."}
        </p>
      ) : (
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-2 text-sm font-medium text-[#f4f7f5] sm:col-span-2">
            <Mail className="h-4 w-4 text-emerald-300" aria-hidden="true" />
            Email me this report
          </div>
          <p className="text-sm text-[#9aa39d] sm:col-span-2">
            Want it in your inbox? Enter your email. Only the email is required.
          </p>
          <div className="sm:col-span-2">
            <label htmlFor="lead-email" className="mb-1.5 block text-sm font-medium text-[#e8eeea]">
              Email
            </label>
            <input
              id="lead-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={controlClass}
              placeholder="you@company.com"
            />
          </div>
          <div>
            <label htmlFor="lead-company" className="mb-1.5 block text-sm font-medium text-[#e8eeea]">
              Company (optional)
            </label>
            <input
              id="lead-company"
              maxLength={120}
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className={controlClass}
            />
          </div>
          <div>
            <label htmlFor="lead-role" className="mb-1.5 block text-sm font-medium text-[#e8eeea]">
              Role (optional)
            </label>
            <input
              id="lead-role"
              maxLength={80}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={controlClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="lead-band" className="mb-1.5 block text-sm font-medium text-[#e8eeea]">
              Monthly LLM spend (optional)
            </label>
            <select
              id="lead-band"
              value={band}
              onChange={(e) => setBand(e.target.value)}
              className={controlClass}
            >
              <option value="">Prefer not to say</option>
              {BANDS.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
          {report.verdict === "high" ? (
            <div className="flex items-start gap-2 sm:col-span-2">
              <input
                id="lead-call"
                type="checkbox"
                checked={wantsCall}
                onChange={(e) => setWantsCall(e.target.checked)}
                className="mt-1 h-4 w-4 accent-emerald-400"
              />
              <label htmlFor="lead-call" className="text-sm text-[#e8eeea]">
                I would like a call with Meterline about capturing this saving.
              </label>
            </div>
          ) : null}
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: "absolute", left: "-9999px" }}
          />
          <div className="sm:col-span-2">
            <button type="submit" disabled={busy} className={primaryBtn}>
              {busy ? "Saving..." : "Email me this report"}
            </button>
            <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-[#8d9891]">
              <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              We store your email, and your workload if you save it. We do not store the text you type in the plain-English box.
            </p>
          </div>
        </form>
      )}

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-sm text-red-100"
        >
          {error}
        </p>
      ) : (
        <p role="alert" className="sr-only" />
      )}
    </section>
  );
}
