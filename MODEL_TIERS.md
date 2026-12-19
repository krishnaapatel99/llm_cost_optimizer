# Model tiers

## What a tier means
Tier 3 = flagship, tier 2 = mid-tier, tier 1 = small, **as each provider positions its own lineup**. A tier is a size class inside one provider, not proof that two providers' models are equal. This is a simplification and is listed under "Judgment calls".

## Minimum tier per task type
The engine (`REQUIRED_TIER` in `src/lib/engine.ts`) recommends only models at or above this tier.

| Task type | Must stay frontier | Good enough is fine | Cheapest that works |
|---|---|---|---|
| Classification / extraction | 3 | 1 | 1 |
| Summarisation | 3 | 2 | 1 |
| Chat | 3 | 2 | 1 |
| RAG / Q&A | 3 | 2 | 1 |
| Code generation | 3 | 2 | 1 |
| Agentic / multi-step | 3 | 3 | 1 |

### Evidence per task type
- **Classification / extraction (tier 1 is enough):** Anthropic's pricing page describes Claude Haiku 5.5 as built for high-volume, latency-sensitive tasks such as classification, extraction and routing. https://docs.claude.com/en/docs/about-claude/pricing — checked 2026-12-17. TODO: add the OpenAI and Google pages that describe their small models the same way.
- **Chat, RAG, summarisation (tier 2):** The same page describes Claude Sonnet 5.5 as the best combination of speed and intelligence. TODO: add one more provider's page and a leaderboard link, for example https://lmarena.ai or https://artificialanalysis.ai/leaderboards/models (open it, note what it shows and the date).
- **Code generation (tier 2):** TODO: add a coding benchmark you have opened, for example https://www.swebench.com, and note which models in each tier it shows.
- **Agentic (tier 3 for good enough):** Anthropic describes Claude Fable 5.2 as for demanding reasoning and long-horizon agentic work (same pricing page). TODO: add a tool-use or agent benchmark you have opened, for example https://gorilla.cs.berkeley.edu/leaderboard.html.

## Placement of each model
| Model | Tier | Evidence |
|---|---|---|
| Claude Fable 5.2 | 3 | https://docs.claude.com/en/docs/about-claude/pricing |
| Claude Sonnet 5.5 | 2 | same page |
| Claude Haiku 5.5 | 1 | same page |
| Mistral Large 4 | 3 | Mistral describes it as its largest and most capable model (add the exact page URL) |
| Magistral Medium | 2 | TODO: Mistral page describing it as a reasoning model |
| Ministral 3 (3B) | 1 | Mistral current model catalogue (add the URL) |
| GPT-6.3 Astra / GPT-6.2 Sol / GPT-6 Luna | 3 / 2 / 1 | TODO: the OpenAI page that describes each |
| Gemini 4 Carbon / Hydrogen, 2.5 Flash-Lite | 3 / 2 / 1 | TODO: the Google models page |
| DeepSeek V4 Pro / Flash | 3 / 1 | TODO: https://api-docs.deepseek.com model page |
| Groq models | TODO | TODO |

## Judgment calls
1. Tiers are size classes inside a provider and the engine treats them as comparable across providers. A mid-tier model from one provider may beat another provider's flagship, so the tool tells users to test the recommendation on their own prompts.
2. Agentic work at "good enough" needs a flagship, because errors compound across steps. This removes the downgrade lever for agentic lines on purpose.
3. Classification at "good enough" allows the smallest tier, which is why classification lines can show large savings.
4. Magistral Medium (a reasoning model) is placed in tier 2 although it costs more than Mistral Large 4. Tiers follow capability class, not price, so it is rarely recommended.
5. DeepSeek and Groq list only two models each, so they have no mid-tier.
6. Routing shares (classification 70%, summarisation 50%, chat and RAG 40%, code and agentic 20%) are assumptions: the more a task tolerates a weaker model, the larger the share. Routing is never applied when the user requires a frontier model.