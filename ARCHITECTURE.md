# Architecture

## System diagram

```mermaid
flowchart TD
  V["Visitor browser (Next.js client)"] -->|plain-English text| I["POST /api/intake"]
  I -->|rate limit + daily cap| P[("Supabase Postgres")]
  I -->|system prompt + text| G["Gemini API"]
  G -->|JSON| I
  I -->|Zod-validated lines with inferred flags| V
  V -->|user reviews and edits| V
  V -->|pure cost engine runs in the browser| R["Results page"]
  R -->|save report| RP["POST /api/reports"]
  RP --> P
  R -->|email form| L["POST /api/leads"]
  L --> P
  L --> E["Resend email"]
  S["GET /r/[id] (server component)"] --> P
  S --> O["opengraph-image (next/og)"]
```

## Data flow, from plain English to report

1. The visitor types a description (maximum 1,000 characters). The form state is also kept in `localStorage`.
2. `/api/intake` checks body size and text length, then the per-IP limit and daily cap (both in Postgres). It calls Gemini 3.5 Flash-Lite in JSON mode with a prompt that lists the models the calculator knows.
3. The reply is parsed and validated with Zod. Unknown model IDs are replaced and flagged, numbers are clamped, and missing fields get defaults and are marked "inferred". On failure, the route returns an error code and the page falls back to the manual form.
4. The user reviews the filled form and presses Calculate. Nothing is calculated before that.
5. `src/lib/engine.ts` runs in the browser. Levers run in a fixed order (model downgrade, routing, prompt caching, batch pricing, the 20% Meterline discount), and each lever starts from the cost left by the previous one, so savings are never counted twice. `report.ts` turns the results into totals, reasons and the top three options.
6. "Create a shareable link" posts the workload lines to `/api/reports`, which validates them, recomputes the totals on the server and stores the report. The email form posts to `/api/leads`, which stores the email and optional fields separately and sends the report link through Resend.
7. `/r/[id]` is a server component that loads the report without exposing email or company information. `generateMetadata` and the Open Graph and Twitter image routes produce the preview metadata and savings image.

## Why this stack

- **Next.js with TypeScript:** share pages need server rendering for link previews, and route handlers provide serverless functions in the same project. One deployment is simpler to maintain.
- **Tailwind and Recharts:** fast styling and a chart library for visualizing cost breakdowns.
- **Zod:** one schema language for AI output, API bodies and stored data.
- **Supabase Postgres:** provides persistent storage and atomic database functions for rate limits and usage counters without a separate server.
- **Resend:** a simple email API for transactional report emails.
- **Not Express:** the brief allows serverless functions. A separate Express server would add CORS, another deployment and additional operational work without a necessary benefit.

## How LLM cost and latency are bounded

- The only LLM call is the optional intake. The manual form works without it.
- Input is limited to 1,000 characters and request bodies to 10 KB. Output is limited to 1,500 tokens.
- Limits per IP: 5 intake calls per 10 minutes, 20 reports per hour and 5 sign-ups per hour. IPs are stored only as salted SHA-256 hashes.
- Daily cap: 1,500 AI calls across all visitors. At an estimated $0.002 per call, that is approximately $3 per day, below the $5 daily limit.
- The counter is updated atomically in Postgres, so concurrent requests cannot pass the cap.
- If the database cannot be reached, the AI route refuses requests, preventing uncontrolled AI usage.
- When the cap is reached, the intake displays a daily-limit message and the manual form remains available.
- Server timeout is 12 seconds and client timeout is 15 seconds. The cap counts calls, not billed tokens, so actual provider costs may vary. A budget alert in the provider console is also recommended.
- The Gemini API key and Supabase service-role key exist only in server environment variables.

## What I would change at 10,000 reports a day

That is about 7 reports per minute on average, with bursts.

- Move rate limits and counters to Redis, or optimize Postgres with indexes, a cleanup job for `rate_hits` and a connection pooler.
- Store the price version and a snapshot of the results with each report, so old reports do not change when prices change.
- Cache Open Graph images on the CDN, keyed by report ID.
- Queue emails with retries and bounce handling.
- Cache intake results by a hash of the text, so repeated descriptions can reuse an earlier extraction. This is a proposed improvement, not currently implemented.
- Add bot protection (CAPTCHA) on forms, and monitoring and alerts for AI spend and error rates.
- If non-web clients such as an embeddable widget grow, move the pure cost code into a standalone API.