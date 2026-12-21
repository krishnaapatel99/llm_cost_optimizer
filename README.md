# LLM Cost Optimizer

A free web app that shows teams how much they overpay for LLM APIs. You describe your workload in plain English or in a form, and you get a deterministic cost breakdown, cheaper models that still meet your quality bar, the pricing levers you are missing, and a shareable report. It is for engineers and founders running LLM features in production, and it is a lead-generation asset for Meterline (the fictional company in the assignment).

- Live: https://llm-cost-optimizer-2ebq.vercel.app/
- Demo video: [Watch the demo](YOUR_GOOGLE_DRIVE_LINK)
- GitHub: https://github.com/krishnaapatel99/llm_cost_optimizer

## Screenshots

<!-- Add home.png here -->
![Home and plain-English box](docs/screenshots/home.png)

<!-- Add results.png here -->
![Results page](docs/screenshots/results.png)

<!-- Add breakdown.png here -->
![Per-line breakdown and top three options](docs/screenshots/breakdown.png)

<!-- Add share.png here -->
![Shared report with preview image](docs/screenshots/share.png)

Lighthouse (mobile, deployed URL): Performance [X], Accessibility [X], Best Practices [X].

## Quick start

Requirements: Node 20 or newer, a Supabase project, a Resend account and a Gemini API key.

```bash
git clone https://github.com/krishnaapatel99/llm_cost_optimizer.git
cd llm_cost_optimizer
npm install
cp .env.example .env.local   # then fill in the values below
```

Run the SQL in `supabase/schema.sql` in the Supabase SQL editor (tables `reports`, `leads`, `ai_usage`, `rate_hits` and the two functions `take_ai_call` and `hit_rate_limit`).

```bash
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm test
```

| Variable | What it is |
|---|---|
| `GEMINI_API_KEY` | Server-only key for the plain-English intake |
| `GEMINI_MODEL` | Model used for intake (`gemini-3.5-flash-lite`) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key. Never put it in client code |
| `RESEND_API_KEY` | Transactional email |
| `EMAIL_FROM` | Sender address, for example `Meterline Reports <onboarding@resend.dev>` |
| `IP_HASH_SALT` | Random string used to hash IPs for rate limiting |
| `NEXT_PUBLIC_SITE_URL` | Public URL, used in emails and share links |

Deploy: import the repo in Vercel, add the variables above, set `NEXT_PUBLIC_SITE_URL` to the live URL, and redeploy. On Windows, development ran in WSL2 because Smart App Control blocked native files from `node_modules`.

## Decisions

1. **One Next.js deployment instead of a separate Express server.** Route handlers are serverless functions, which the brief allows, and one deployment avoids CORS, cold starts and a second host. The cost is less physical separation, so server code lives in `src/server/` and the cost logic is pure TypeScript that could move into a standalone service.
2. **AI only where it helps.** The LLM turns text into form fields, and the user reviews them (inferred values are marked) before any cost is shown. Costs and recommendations are plain code. The trade-off is one more step for the user, but the numbers are reproducible and testable.
3. **Rate limits and the daily AI cap live in Postgres, not in memory.** They work across serverless instances, and they fail closed: if the database is unreachable, the AI route refuses requests. The cost is a database call per AI request.
4. **List prices and stated assumptions.** I use official list prices with a check date, a flat 20% Meterline discount, assumed routing shares, DeepSeek peak prices, and I ignore cache storage fees. This makes the report an estimate, not a quote, and the page says so.
5. **Tiers are provider size classes backed by documentation, not benchmarks.** Comparing tiers across providers is weak, so every recommendation tells the user to test on their own prompts. Where the sources disagree (agentic work), `MODEL_TIERS.md` says so.

**Known limits:** Resend without a verified domain may only deliver to the account owner, so the report link is also shown on screen. Public reports are recomputed from current prices, so an old report can change when prices change. Response caching, output-token limits and retrieval limits are not included in the savings figure.

## Documents

`ARCHITECTURE.md`, `BUILD_LOG.md`, `RETRO.md`, `TESTS.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `METRICS.md`, `LANDING_COPY.md`, `CUSTOMER_CONVERSATIONS.md`.
