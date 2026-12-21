# Unit Economics

All figures are rough estimates, and every assumption is mine. I will correct them as I get real data.

## What a converted customer is worth

- A typical qualified customer spends $5,000 a month on LLMs at list price.
- Meterline sells committed capacity at list minus 20% (the same discount the tool assumes), so the customer pays $4,000 a month, which is $48,000 a year in revenue.
- Meterline buys that capacity at list minus 30% (assumed, from volume commitments), a cost of $3,500. Gross profit is $500 a month, or $6,000 a year, a 12.5% gross margin.
- Average customer life is 24 months (about 4% monthly churn, assumed).
- Lifetime gross profit is $500 x 24 = $12,000. Lifetime revenue is $96,000.

## The funnel I need

My initial assumption is:

- 12% of reports show more than $1,000 a month in potential savings.
- 25% of those users book a call.
- 20% of calls become customers.

That is:

0.12 x 0.25 x 0.20 = **0.6% of reports becoming customers.**

Each number is a guess, and the first is the shakiest because many visitors may be small spenders.

### What I learned from customer conversations

I completed two customer conversations:

- JalViks spends around $1 normally, with spending increasing during periods of heavy weather and traffic.
- The broadcasting company spends around $1–$1.50 or less per month. Its main concern is answer accuracy rather than reducing LLM costs.

Both conversations involved businesses with very low LLM spending. This makes me less confident that a large percentage of visitors will have significant savings opportunities.

However, these are only two conversations and do not represent the entire target market. I will keep 12% as my base assumption until I have more data.

### Downside scenarios

I also want to understand what happens if fewer reports show significant savings.

| Scenario | Reports with over $1k monthly savings | Report-to-customer conversion |
|---|---:|---:|
| Base case | 12% | 0.6% |
| Downside | 5% | 0.25% |
| Severe downside | 2% | 0.1% |

The booking and call-to-customer assumptions remain at 25% and 20% in these scenarios.

## Cost to acquire a customer, per channel

There is no paid budget, so cost is my time at $50 an hour.

For the base case, customers = reports x 0.6%.

| Channel | Time cost | Reports | Expected customers | CAC |
|---|---:|---:|---:|---:|
| Launch posts (Show HN, Reddit, X, Product Hunt) | $1,500 | 400 | 2.4 | ~$625 |
| Newsletters and directories | $250 | 80 | 0.48 | ~$520 |
| Content and answering bill threads | $1,000 | 60 | 0.36 | ~$2,800 |
| Meterline Usage Index (per edition) | $1,500 | 150 | 0.9 | ~$1,670 |

A healthy ceiling is a third of lifetime gross profit, or $4,000. All four channels are below it under the base assumptions.

For the launch channel, each report costs $3.75 ($1,500 / 400), so CAC stays under $4,000 as long as reports turn into customers at 0.094% or better, about one-sixth of my assumed rate.

### How CAC changes in the downside scenarios

| Channel | CAC at 5% savings reports | CAC at 2% savings reports |
|---|---:|---:|
| Launch posts | $1,500 | $3,750 |
| Newsletters and directories | $1,250 | $3,125 |
| Content and bill threads | ~$6,670 | ~$16,670 |
| Meterline Usage Index | $4,000 | $10,000 |

This shows that some channels become too expensive if the percentage of high-savings reports is much lower than expected. Content and the Usage Index would need to be reconsidered under these scenarios.

## What must be true for $1M ARR in 18 months

$1,000,000 / $48,000 is about **21 active customers**.

Without accounting for churn, acquiring 21 customers would be enough. With the assumed 4% monthly churn, the actual number acquired depends on when customers join. Around 25–30 acquired customers is a rough planning estimate if acquisition happens throughout the 18 months.

At the base conversion rate of 0.6%, acquiring 25 customers needs about 4,200 reports, or around 233 a month on average. Traffic would have to grow from about 150 a month to 350 or more.

If only 5% of reports show more than $1,000 in monthly savings, conversion drops to 0.25%. I would then need about 10,000 reports for 25 customers, around 556 a month.

If only 2% show those savings, conversion drops to 0.1%. I would need around 25,000 reports, or about 1,389 a month.

Four things must hold:

1. Enough visitors are real teams spending around $5,000 a month or more on LLMs.
2. Meterline can really buy capacity at a 30% discount and deliver it reliably.
3. Customers trust a number from a tool built by the vendor, so the "How we calculated this" section and the honest "already efficient" answer matter.
4. Teams are willing to sign a commitment. If the usual commitment is smaller than $5,000 a month, I need more customers.

The $1M here is revenue. At a 12.5% margin, it produces about $125,000 of gross profit, so the business needs the gateway or other services to add margin.

## Validation status

These figures have not been validated with actual commercial or customer data. The discounts, customer lifetime and conversion rates are planning assumptions used to understand whether the business model could work. The two customer conversations provided early feedback, but they are not enough to establish market-wide demand. I would validate these assumptions through provider pricing discussions, customer interviews and actual product conversion data after launch.