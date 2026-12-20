export type Tier = 1 | 2 | 3; // 1 = smallest, 2 = mid-tier, 3 = flagship

export type Model = {
  id: string;
  provider: string;
  name: string;
  tier: Tier;
  inputPer1M: number;
  outputPer1M: number;
  cacheReadPer1M: number | null;
  batchDiscount: number | null;
  source: string;
  checkedOn: string;
};

export const MODELS: Model[] = [
  // ---------- OpenAI ----------
  {
    id: "openai-gpt-6.3-astra",
    provider: "OpenAI",
    name: "GPT-6.3 Astra",
    tier: 3,
    inputPer1M: 8.0,
    outputPer1M: 40.0,
    cacheReadPer1M: 0.4,
    batchDiscount: 0.5,
    source: "https://developers.openai.com/api/docs/pricing",
    checkedOn: "2026-12-17",
  },
  {
    id: "openai-gpt-6.2-sol",
    provider: "OpenAI",
    name: "GPT-6.2 Sol",
    tier: 2,
    inputPer1M: 2.0,
    outputPer1M: 10.0,
    cacheReadPer1M: 0.1,
    batchDiscount: 0.5,
    source: "https://developers.openai.com/api/docs/pricing",
    checkedOn: "2026-12-17",
  },
  {
    id: "openai-gpt-6-luna",
    provider: "OpenAI",
    name: "GPT-6 Luna",
    tier: 1,
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    cacheReadPer1M: 0.01,
    batchDiscount: 0.5,
    source: "https://developers.openai.com/api/docs/pricing",
    checkedOn: "2026-12-17",
  },

  // ---------- Anthropic ----------
  {
    id: "anthropic-fable-5.2",
    provider: "Anthropic",
    name: "Claude Fable 5.2",
    tier: 3,
    inputPer1M: 8.0,
    outputPer1M: 40.0,
    cacheReadPer1M: 0.2,
    batchDiscount: 0.5,
    source: "https://docs.claude.com/en/docs/about-claude/pricing",
    checkedOn: "2026-12-17",
  },
  {
    id: "anthropic-sonnet-5.5",
    provider: "Anthropic",
    name: "Claude Sonnet 5.5",
    tier: 2,
    inputPer1M: 2.0,
    outputPer1M: 10.0,
    cacheReadPer1M: 0.1,
    batchDiscount: 0.5,
    source: "https://docs.claude.com/en/docs/about-claude/pricing",
    checkedOn: "2026-12-17",
  },
  {
    id: "anthropic-haiku-5.5",
    provider: "Anthropic",
    name: "Claude Haiku 5.5",
    tier: 1,
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    cacheReadPer1M: 0.01,
    batchDiscount: 0.5,
    source: "https://docs.claude.com/en/docs/about-claude/pricing",
    checkedOn: "2026-12-17",
  },

  // ---------- Google ----------
  {
    id: "google-gemini-4-carbon",
    provider: "Google",
    name: "Gemini 4 Carbon",
    tier: 3,
    inputPer1M: 4.0, // price from 1 Dec 2026 (was $2.00 / $10.00 until 30 Nov)
    outputPer1M: 20.0,
    cacheReadPer1M: 0.2,
    batchDiscount: 0.5,
    source: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedOn: "2026-12-17",
  },
  {
    id: "google-gemini-4-hydrogen",
    provider: "Google",
    name: "Gemini 4 Hydrogen",
    tier: 2,
    inputPer1M: 1.5,
    outputPer1M: 7.5,
    cacheReadPer1M: 0.075,
    batchDiscount: 0.5,
    source: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedOn: "2026-12-17",
  },
  {
    id: "google-gemini-3.5-flash-lite",
    provider: "Google",
    name: "Gemini 3.5 Flash-Lite",
    tier: 1,
    inputPer1M: 0.3,
    outputPer1M: 2.5,
    cacheReadPer1M: 0.03,
    batchDiscount: 0.5,
    source: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedOn: "2026-12-17",
  },

  // ---------- Mistral ----------
  {
    id: "mistral-large-4",
    provider: "Mistral",
    name: "Mistral Large 4",
    tier: 3,
    inputPer1M: 0.7,
    outputPer1M: 2.1,
    cacheReadPer1M: 0.07,
    batchDiscount: 0.5,
    source: "https://mistral.ai/pricing",
    checkedOn: "2026-12-17",
  },
   {
    id: "mistral-small-4",
    provider: "Mistral",
    name: "Mistral Small 4",
    tier: 2,
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cacheReadPer1M: null,
    batchDiscount: null,
    source: "https://docs.mistral.ai/models/pricing",
    checkedOn: "2026-12-20",
  },
  {
    id: "mistral-ministral-3-3b",
    provider: "Mistral",
    name: "Ministral 3 (3B)",
    tier: 1,
    inputPer1M: 0.1,
    outputPer1M: 0.1,
    cacheReadPer1M: null,
    batchDiscount: 0.5,
    source: "https://mistral.ai/pricing",
    checkedOn: "2026-12-17",
  },

  // ---------- DeepSeek (peak-hour prices, no batch discount listed) ----------
  {
    id: "deepseek-v4-pro",
    provider: "DeepSeek",
    name: "DeepSeek V4 Pro",
    tier: 3,
    inputPer1M: 1.32,
    outputPer1M: 3.96,
    cacheReadPer1M: 0.044,
    batchDiscount: null,
    source: "https://api-docs.deepseek.com/quick_start/pricing",
    checkedOn: "2026-12-17",
  },
  {
    id: "deepseek-flash",
    provider: "DeepSeek",
    name: "DeepSeek Flash",
    tier: 1,
    inputPer1M: 0.3,
    outputPer1M: 1.2,
    cacheReadPer1M: 0.006,
    batchDiscount: null,
    source: "https://api-docs.deepseek.com/quick_start/pricing",
    checkedOn: "2026-12-17",
  },

  // ---------- Groq (OpenAI's open-weight GPT-OSS models) ----------
  {
    id: "groq-gpt-oss-120b",
    provider: "Groq",
    name: "GPT-OSS 120B",
    tier: 3,
    inputPer1M: 0.33,
    outputPer1M: 0.71,
    cacheReadPer1M: 0.17,
    batchDiscount: 0.5,
    source: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    checkedOn: "2026-12-17",
  },
  {
    id: "groq-gpt-oss-20b",
    provider: "Groq",
    name: "GPT-OSS 20B",
    tier: 1,
    inputPer1M: 0.17,
    outputPer1M: 0.36,
    cacheReadPer1M: 0.09,
    batchDiscount: 0.5,
    source: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    checkedOn: "2026-12-17",
  },
];

export const getModel = (id: string, models: Model[] = MODELS): Model => {
  const m = models.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown model: ${id}`);
  return m;
};