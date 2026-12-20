## Day 1 — 2026-12-16

**Hours worked:** 0
**Shipped today:** Nothing. I received the brief on 15 Dec at about 4:45 PM IST and read it, but did not start building.
**Learned:** The project is an LLM cost optimizer with six required features, a set of required files, and three customer conversations. Assumption: I count the six days after release (16 to 21 Dec) as Day 1 to Day 6, since the deadline is release date + 6 days.
**Stuck on:** I did not fully understand the brief and spent the time working out what to build and how to split the work.
**Tomorrow:** Set up the project, put it online, and start the cost engine.

## Day 2 — 2026-12-17

**Hours worked:** 6
**Shipped today:** Scaffolded the Next.js + TypeScript project, set up CI, collected model prices into models.ts, wrote the cost engine with ordered levers and 7 tests.
**Learned:** Why levers must be applied in a fixed order, so that savings are not counted twice.
**Stuck on:** Finding current model names and prices on the provider pricing pages.
**Tomorrow:** Results page, plain-English intake, and the first customer conversation.

## Day 3 — 2026-12-18

**Hours worked:** 5
**Shipped today:** Built the cost engine with levers applied in a fixed order (downgrade, routing, caching, batch, 20% Meterline discount), where each lever starts from the cost left by the previous one. Wrote 8 passing tests, including one that proves savings are not double-counted. Built the multi-line workload form with all 7 fields per line, saved in localStorage so it survives a reload. Lint, type-check and tests all pass.
**Learned:** Computing each lever as the difference between two steps makes the savings add up exactly to the total, which is what stops double-counting. React's newer lint rules do not allow setState inside an effect, so I moved the localStorage hook to useSyncExternalStore.
**Stuck on:** Vitest would not start on Windows, first with "Cannot find native binding" and then with "An Application Control policy has blocked this file". Reinstalling did not help, and the second error showed that Windows Smart App Control was blocking native files in node_modules. I moved my terminal to WSL2 and the tests ran. Groq lists only two Llama models, so it has no mid-tier (assumption).
**Tomorrow:** Results page with the lever chart, plain-English intake with schema validation and a manual fallback, MODEL_TIERS.md, and the first customer conversation.

## Day 4 — 2026-12-19

**Hours worked:** 6
**Shipped today:** Completed the main results page with headline metrics (current spend, optimised spend, and annual savings), per-line recommendations, top-three model options, and a lever breakdown chart. Built the plain-English AI intake feature with schema validation using Zod and a manual form fallback. Integrated the intake into the main page, including visual indicators for AI-inferred fields and displaying the generated results. Added per-IP rate limiting and a daily usage cap to protect the AI endpoint. Built the report generation logic with savings verdicts, recommendation reasons, and ranked model options based on task-aware quality tiers. Added documentation in PROMPTS.md and MODEL_TIERS.md covering the AI prompts and model tier classifications.

**Learned:** How to connect an AI-powered natural-language intake to a structured application workflow using schema validation. Why inferred fields should be clearly marked so users can review and correct AI-generated assumptions. How task-aware quality requirements help rank cheaper model alternatives without recommending models that fail the user's quality requirements. Also learned the importance of protecting AI endpoints with rate limits and daily usage caps.

**Stuck on:** [Add any issues you faced today, if applicable.]

**Tomorrow:** Implement database persistence and result sharing, add email functionality, complete the remaining security and protection requirements, and conduct the second and third customer interviews. Update the BUILD_LOG and test the complete application end to end.