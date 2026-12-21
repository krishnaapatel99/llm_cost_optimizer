# Landing copy

## Hero headline
Find out how much you overpay for LLM APIs

## Subheadline
Describe your workload in plain English. Get an instant cost breakdown, cheaper models that still fit, and the pricing levers you're missing.

## Primary CTA
Calculate my savings

## Social proof (MOCKED: placeholder content, not real customers)
- "I didn't realise our nightly tagging job ran on the same model as our chatbot." (Mocked quote, Head of Engineering, Series A startup)
- "The caching line alone paid for the afternoon I spent reading pricing pages." (Mocked quote, backend engineer, seed-stage startup)
- Replace these with real, permitted quotes from the customer conversations once people agree to be named.

## FAQ

**Is my data stored?**
Your form data is kept in your own browser so it survives a reload. We save a report on our servers only when you press "Create a shareable link" or "Email me this report". A saved report holds models, volumes and savings, never your email or company. Your email, and the optional company, role and spend band, are stored separately and only if you submit the form. The text you type in the plain-English box is sent to our server and on to an AI model (Google's Gemini API) to fill in the form, and our app does not save it in its database. To limit abuse we count requests per visitor using a salted hash of the IP address, not the address itself.

**How accurate is this?**
It is an estimate, not a quote. Prices come from each provider's official pricing page, with check dates listed in `PRICING_SOURCES.md`. The Meterline discount is an assumed flat 20%, and the routing shares (for example 70% of classification requests going to a small model) are assumptions. We cannot know whether a cheaper model is good enough for your prompts, so test a recommendation on a sample of your own traffic before you switch. Prices change often.

**Is an AI deciding what I should switch to?**
No. The AI only turns your description into form fields, which you review and edit. The cost maths and the recommendations are plain code. Models are grouped into quality tiers per task type, and each placement has a source in the project's `MODEL_TIERS.md`.

**Why is it free?**
It is made by Meterline, which sells discounted committed API capacity and a routing gateway. If your report shows a large saving, we offer a call. If it shows little, we say so and offer a price-drop alert instead.

**Do I need an account?**
No. You see your full results first. We ask for an email only if you want the report saved or sent to you.