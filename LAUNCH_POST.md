# Launch thread (X)

**1/** Most teams pick one LLM at launch and never look again. Every request, even simple ticket tagging, goes to a frontier model. I built a free tool that shows what that costs: https://llm-cost-optimizer-2ebq.vercel.app/

**2/** You describe your workload in plain English (or fill a form). An AI turns it into fields, you check them, and then plain code, not AI, does the maths.

**3/** It tests five levers in a fixed order so savings are never double counted: a cheaper model, routing easy requests to a small one, prompt caching, batch pricing, and a committed-use discount.

**4/** Example: A customer support chatbot using GPT-6.2 Sol, handling 50,000 requests per month with 1,500 input tokens and 300 output tokens per request. About 40% of input is repeated, and 20% of requests can wait for batch processing. {CURRENT MONTHLY COST} a month became {OPTIMISED MONTHLY COST} a month, and most of the saving came from {BIGGEST LEVER}. Here is the report: http://localhost:3000/r/lgf-eX9y

**5/** It also says so when you're already efficient. Under $50 a month of savings, it tells you that and offers a price-drop alert instead of inventing a number.

**6/** Prices come from official pages (checked on the dates listed in PRICING_SOURCES.md), and the model tiers have sources in the repo: https://github.com/krishnaapatel99/llm_cost_optimizer. Tell me what's wrong or missing.