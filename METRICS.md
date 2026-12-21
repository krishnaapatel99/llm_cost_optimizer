# Metrics

People use a cost calculator a few times a year, so daily active users says nothing. What matters is whether the tool produces qualified leads and whether people pass it on.

## North Star: qualified reports per week

A qualified report is a completed report with at least $1,000 a month in identified savings that has been saved with an email or shared by link. It is the closest measurable step to a Meterline sales call, and it only grows if people get an answer they believe and trust enough to act on.

I would also pay attention to reports with very low potential savings. The customer conversations showed that some businesses already spend very little on LLM APIs, so these users should not be treated as completely irrelevant.

## Three input metrics

1. **Report completion rate:** completed reports divided by visits. It shows whether the form and the plain-English box are easy enough.
2. **Share rate and return visits:** public links created per report, and visits that arrive through a shared link. This is the growth loop, and it shows whether the report is worth sharing.
3. **High-savings capture rate:** the share of reports above $1,000 a month that end in an email or a call request. It shows whether the results page earns trust.

I would also track price-drop sign-ups from low-savings reports, if this offer is available. This would help measure whether users who have little to save today are still interested in hearing about future opportunities.

## What I would instrument first

The `reports` and `leads` tables already give me report counts, savings, email captures and call requests.

Next I would add a small server-side event log, with no third-party tracker so it matches the "Is my data stored?" answer: page view, intake used, intake failed or fell back, calculate pressed, link created, shared-link view, lead submitted, call requested.

I would also track how many reports show low potential savings and how many of those users sign up for price-drop updates, if that option is implemented.

The intake fallback rate matters most, because it shows whether the AI part works in practice.

## What would make me change direction

These are proposed thresholds, not measured results:

- After 500 completed reports, fewer than 5% of high-savings reports lead to an email or a call request. The savings number may not be believable, so I would stop adding features and interview ten users about trust.
- Shared-link visits per report stay under 0.3. The share loop is not working, and I would redesign the share card first.
- The AI intake falls back to the manual form more than a quarter of the time. I would fix the prompt or the schema before spending any effort on distribution.
- Most reports show less than $50 a month in potential savings. The audience may be wrong, so I would change where I post before changing the tool.
- Low-savings reports get little engagement with the price-drop offer. I would reconsider whether that offer is useful to this audience.