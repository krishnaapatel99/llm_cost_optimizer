# Model tiers

## What a tier means
Tier 3 = flagship, tier 2 = mid-tier, tier 1 = small, as each provider positions its own lineup. A tier is a size class inside one provider, not proof that two providers' models are equal (see "Judgment calls"). Evidence is provider documentation, which the brief allows. I did not cite a leaderboard because I did not open one.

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

### Evidence per task type (opened 2026-12-20)
- **Classification / extraction, tier 1 is enough.** Anthropic describes Claude Haiku 5.5 as built for high-volume, latency-sensitive work such as classification, extraction and routing (https://docs.claude.com/en/docs/about-claude/pricing). Google says to keep Gemini 3.5 Flash-Lite for high-volume classification, routing and low-latency uses (https://aistudio.google.com/docs/whats-new-gemini-4-hydrogen.md.txt). OpenAI's guidance recommends GPT-6 Luna for small, repeatable tasks such as extracting fields when the expected result is clear (https://developers.openai.com/codex/model-selection.md).
- **Chat, RAG, summarisation, tier 2.** Anthropic describes Claude Sonnet 5.5 as the best combination of speed and intelligence (same pricing page). OpenAI recommends starting most API workflows with GPT-6.2 Sol (model-selection page above). Google names Gemini 4 Hydrogen as the default model for everyday work (https://aistudio.google.com/docs/choosing-a-model).
- **Code generation, tier 2.** OpenAI describes GPT-6.2 Sol as the model for everyday coding and agent workflows (https://developers.openai.com/api/docs/changelog), and Google lists Hydrogen for everyday coding and tool-using agents (choosing-a-model page above).
- **Agentic work, tier 3 for good enough.** Anthropic describes Claude Fable 5.2 as for demanding reasoning and long-horizon agentic work (Anthropic pricing page). Google describes Carbon as its most capable reasoning model, built for complex engineering and autonomous multi-step agents (https://aistudio.google.com/docs/models/gemini-4-carbon). This is a cautious choice: see judgment call 2.

## Placement of each model
| Model | Tier | What the provider says | Source |
|---|---|---|---|
| Claude Fable 5.2 | 3 | For demanding reasoning and long-horizon agentic work | https://docs.claude.com/en/docs/about-claude/pricing |
| Claude Sonnet 5.5 | 2 | The best combination of speed and intelligence | same page |
| Claude Haiku 5.5 | 1 | For high-volume, latency-sensitive tasks such as classification and extraction | same page |
| GPT-6.3 Astra | 3 | OpenAI's flagship model for its hardest projects | https://developers.openai.com/api/docs/models/gpt-6.3-astra |
| GPT-6.2 Sol | 2 | Where OpenAI recommends starting for most API workflows | https://developers.openai.com/codex/model-selection.md |
| GPT-6 Luna | 1 | For small, repeatable tasks | same page |
| Gemini 4 Carbon | 3 | Google's most capable reasoning model | https://aistudio.google.com/docs/models/gemini-4-carbon |
| Gemini 4 Hydrogen | 2 | The default model for everyday coding, apps and agents | https://aistudio.google.com/docs/choosing-a-model |
| Gemini 3.5 Flash-Lite | 1 | Lowest-cost general model for extraction, translation and summarisation | same page |
| Mistral Large 4 | 3 | Mistral's most capable model for agentic coding (Public Preview at the time of checking) | https://docs.mistral.ai/models/overview and https://docs.mistral.ai/models.md |
| Mistral Small 4 | 2 | A single efficient model that combines instruction following, reasoning and coding; sits between Large 4 and Ministral 3 (3B) | https://docs.mistral.ai/models/overview |
| Ministral 3 (3B) | 1 | A tiny, efficient model; generally available | https://docs.mistral.ai/models/ministral-3-3b |
| DeepSeek V4 Pro | 3 | DeepSeek's premium flagship; Artificial Analysis scored it 53 on its Intelligence Index against 40 for V4 Flash (reported by Reuters) | https://www.business-standard.com/world-news/deepseek-launches-v4-pro-at-prices-up-to-14-times-higher-than-v4-flash-126081401577_1.html and https://api-docs.deepseek.com/quick_start/pricing |
| DeepSeek Flash | 1 | The cheaper of DeepSeek's two current models | https://api-docs.deepseek.com/quick_start/pricing |
| GPT-OSS 120B (Groq) | 3 | The larger of the two GPT-OSS models on Groq; no quality description found, placed by size | https://console.groq.com/docs/model/openai/gpt-oss-120b |
| GPT-OSS 20B (Groq) | 1 | The smaller GPT-OSS model on Groq, placed by size | https://console.groq.com/docs/model/openai/gpt-oss-20b |

## Judgment calls
1. Tiers are size classes inside a provider, and the engine treats them as comparable across providers. A mid-tier model from one provider may beat another provider's flagship, so the report tells users to test a recommendation on their own prompts.
2. Agentic work at "good enough" needs a flagship. This is a cautious rule, because errors add up across steps. It is not fully backed by the sources: OpenAI and Google both describe their mid-tier models (GPT-6.2 Sol, Gemini 4 Hydrogen) as suitable for everyday agent workflows. The rule may therefore overstate what simple agents need, and users who accept more risk can choose "cheapest that works".
3. Classification at "good enough" allows the smallest tier, which is why classification lines can show large savings.
4. Mistral Large 4 was a Public Preview when checked, so it may change. I kept it because Mistral describes it as its most capable model. For the mid-tier I used Mistral Small 4, because it sits between Large 4 and Ministral 3 (3B) in size and price and its prices are on Mistral's own table. Mistral Medium 3.5 also exists, but I could not confirm its price on that table, so I left it out. Magistral Medium is deprecated, and Mistral 5 Nano and Flash were still previews when checked, so I left those out too. Because Small 4 is cheap, it will often be the cheapest option for tasks that need tier 2.
5. DeepSeek and Groq each list only two current models, so neither has a mid-tier. DeepSeek Flash is in tier 1 because it is the cheaper model, not because it is tiny. Groq's two models are OpenAI's open-weight GPT-OSS models, not Llama, and I placed them by size because I found no provider description of their quality.
6. Gemini 4 Carbon's price rose on 1 December 2026, and the engine uses the new price. Prices for the other providers can change too, so every entry carries a check date.
7. Routing shares (classification 70%, summarisation 50%, chat and RAG 40%, code and agentic 20%) are my assumptions: the more a task tolerates a weaker model, the larger the share. Routing is never applied when the user requires a frontier model.