# Pricing Sources

All prices are USD per 1M tokens, standard processing, short context. Every price below is also in `src/data/models.ts`.

## OpenAI
- GPT-6.3 Astra: input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- GPT-6.2 Sol: input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching (cached input read): Astra $0.40 / Sol $0.10 / Luna $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Batch API: 50% off input, output and cached input for all three models — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Note: GPT-6 Astra is listed at higher prices; the newer GPT-6.3 Astra is used as the flagship.

## Anthropic
- Claude Fable 5.2: input $8.00 / output $40.00 per 1M tokens — https://docs.claude.com/en/docs/about-claude/pricing — checked 2026-12-17
- Claude Sonnet 5.5: input $2.00 / output $10.00 per 1M tokens — https://docs.claude.com/en/docs/about-claude/pricing — checked 2026-12-17
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts up to 100K tokens) — https://docs.claude.com/en/docs/about-claude/pricing — checked 2026-12-17
- Prompt caching, 5-minute write / read: Fable 5.2 $10.00 / $0.20, Sonnet 5.5 $2.50 / $0.10, Haiku 5.5 $0.125 / $0.01 per 1M tokens — https://docs.claude.com/en/docs/about-claude/pricing — checked 2026-12-17
- Prompt caching, 1-hour write: Fable 5.2 $16.00, Sonnet 5.5 $4.00, Haiku 5.5 $0.20 per 1M tokens — https://docs.claude.com/en/docs/about-claude/pricing — checked 2026-12-17
- Batch API: 50% off standard input and output for all three models (Fable 5.2 $4 / $20, Sonnet 5.5 $1 / $5, Haiku 5.5 $0.05 / $0.25 per 1M tokens) — https://docs.claude.com/en/docs/about-claude/pricing — checked 2026-12-17
- Note: Haiku 5.5 costs more for prompts over 100,000 tokens (input $0.50 / output $2.50). The engine uses the up-to-100K price, so very long prompts would cost more than the tool estimates.

## Google (Gemini API, paid tier, standard processing)
- Gemini 4 Carbon: input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Gemini 4 Hydrogen: input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Gemini 2.5 Flash-Lite: input $0.10 / output $0.40 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Context caching: Carbon $0.20 and Hydrogen $0.075 per 1M tokens (implicit caching); Gemini 2.5 Flash-Lite $0.01 per 1M tokens (one shared price for read and write) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Context caching storage: Gemini 2.5 Flash-Lite $1.00 per 1M tokens per hour (not included in the engine's savings) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Batch API: 50% off input and output for all three models (Carbon $2.00 / $10.00, Hydrogen $0.75 / $3.75, Flash-Lite $0.05 / $0.20 per 1M tokens) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Note: Carbon and Hydrogen use implicit caching only; Flash-Lite has a separate context-caching price plus a storage charge. The engine treats them all as a single cache-read price.
- Note: Gemini 2.5 Flash-Lite is an older generation than the Gemini 4 models, but it is listed as available and is the cheapest current Gemini model.

## Mistral (API, standard processing, global inference pricing)
- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-17
- Magistral Medium: input $2.00 / output $5.00 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-17
- Ministral 3 (3B): input $0.10 / output $0.10 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-17
- Prompt caching (cached input read): Mistral Large 4 $0.07 per 1M tokens; no cached input price is listed for Magistral Medium or Ministral 3 (3B), so the engine assumes no caching savings for them — https://mistral.ai/pricing — checked 2026-12-17
- Batch API: 50% off input and output for all three models (Large 4 $0.35 / $1.05, Magistral Medium $1.00 / $2.50, Ministral 3 (3B) $0.05 / $0.05 per 1M tokens) — https://mistral.ai/pricing — checked 2026-12-17
- Note: Mistral Large 4 is described by Mistral as its flagship and most capable model, so it is the flagship here. Magistral Medium is a reasoning-specialised model that costs more than Large 4, so tiers reflect capability category, not price order.
- Note: Ministral 3 (3B) is the current model; the older, separately named Ministral 3B is deprecated and is not used.

## DeepSeek (API, peak-hour prices, cache-miss input)
- DeepSeek V4 Pro (deepseek-v4-pro, DeepSeek-V4-Pro-0813): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com — checked 2026-12-17
- DeepSeek Flash (deepseek-flash, DeepSeek-V4.1-Flash-1214): input $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com — checked 2026-12-17
- Prompt caching (cache hit input): V4 Pro $0.044, Flash $0.006 per 1M tokens — https://api-docs.deepseek.com — checked 2026-12-17
- Off-peak prices are half of peak (V4 Pro $0.66 / $1.98, cache hit $0.022; Flash $0.15 / $0.60, cache hit $0.003). Peak hours are 01:00-04:00 and 06:00-10:00 UTC, Monday to Friday, excluding Chinese public holidays. The engine uses peak prices.
- No batch pricing is listed, so the engine assumes no batch savings for DeepSeek models.
- Note: DeepSeek lists only two current models, so there is no mid-tier DeepSeek model in the tool.

## Groq (API, production models)
- GPT-OSS 120B (`openai/gpt-oss-120b`): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-120b — checked 2026-12-17
- GPT-OSS 20B (`openai/gpt-oss-20b`): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-20b — checked 2026-12-17
- Prompt caching (cached input read): GPT-OSS 120B $0.17 / GPT-OSS 20B $0.09 per 1M tokens — individual model pricing pages — checked 2026-12-17
- Batch API: 50% off synchronous input and output pricing for both models (GPT-OSS 120B $0.165 / $0.355, GPT-OSS 20B $0.085 / $0.18 per 1M tokens) — https://console.groq.com/docs/batch — checked 2026-12-17
- Note: Batch discount does not stack with prompt caching. Batch requests receive the 50% discount regardless of cache status.
- Note: Both models are listed as production models. GPT-OSS 120B is Groq's featured model and is used as the flagship; GPT-OSS 20B is the smaller, cheaper option.
- Note: Other production models in the supplied Supported Models list either have Contact Sales pricing or are audio models. No publicly priced production mid-tier text model is included in this selection.
