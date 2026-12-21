# Tests

## Running tests

Run all automated tests:

```bash
npm test
```

Run the cost engine tests individually:

```bash
npx vitest run src/lib/engine.test.ts
```

Run lint and type-check:

```bash
npm run lint
npm run typecheck
```

GitHub Actions runs tests, lint and type-check through `.github/workflows/ci.yml` on pushes to the main branch.

**Last confirmed test run:** 33 tests passing.

## Cost engine: `src/lib/engine.test.ts`

Tests cover:
- Calculating current costs using per-token prices.
- Downgrading to cheaper models while respecting quality requirements.
- Avoiding double-counting savings across optimization levers.
- Prompt caching and model routing.
- Comparing recommended model options.
- Preventing negative savings.
- Applying the committed-use discount.

## Report builder: `src/lib/report.test.ts`

Tests cover:
- Calculating headline cost and savings totals.
- Summing individual optimization lever savings.
- Identifying high- and low-savings reports.
- Handling unknown models.
- Generating recommendation explanations.
- Limiting the number of displayed options.

## LLM output validation: `src/lib/intake.test.ts`

Tests cover:
- Accepting valid AI-generated output.
- Handling JSON wrapped in Markdown fences.
- Rejecting invalid JSON and unknown task types.
- Validating counts and percentages.
- Handling missing fields and inferred values.
- Replacing unknown model IDs.
- Clamping excessively large numbers.

## API input schemas: `src/server/schemas.test.ts`

Tests cover:
- Validating report input.
- Rejecting invalid volumes and excessive workload lines.
- Validating percentage shares.
- Validating email addresses and lead submissions.
- Checking spend-band values.

## Rate limiting: `src/lib/rateLimit.test.ts`

Tests cover:
- Enforcing request limits.
- Allowing requests after the rate-limit window expires.
- Separating limits by IP.
- Enforcing and resetting the daily AI call cap.
- Calculating rate-limit windows.

## CSV import: `src/lib/csvImport.test.ts`

Tests cover:
- Handling quoted commas.
- Calculating average tokens per request.
- Scaling usage to 30 days.
- Mapping model names.
- Rejecting files without a request-count column.

## Test fixtures

`src/lib/testFixtures.ts` contains sample model data used by tests. It is not itself a test file.