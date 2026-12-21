# Customer Conversations

**Status:** 2 of 3 conversations completed.

**Note:** These notes are based on phone conversations. Customer statements are lightly edited for readability and should not be treated as verbatim transcripts.

---

## 1. JalViks — Kushal Dubey

**Role:** AI Intern  
**Company stage:** Series A  
**Approx. monthly LLM spend:** Around $1 normally, increasing to approximately $3 during monsoon or heavy-weather periods.  
**Date / format:** [Add date] · Phone call · [Add duration]

### What I learned

- They use response caching, so previously answered questions can be returned without making another LLM API call.
- They initially tried local models but switched to cloud APIs because of hardware limitations.
- One of their main challenges is handling traffic spikes during changing weather conditions, especially during the monsoon.
- Their model choice is also influenced by the need to understand farmers' queries, including queries expressed in their local languages.
- Their LLM spending changes depending on weather conditions and platform usage.

### Customer statements

- “The main challenge is handling traffic spikes during different weather conditions.”
- “We need an LLM that can understand the language farmers use.”
- “Our LLM costs change depending on the weather conditions.”

### What surprised me

Their LLM spending is closely connected to weather conditions. During periods of higher activity, spending can increase significantly compared to a normal month.

### What I changed in my product

- Made the monthly request-volume input clearer by asking users to consider their busiest month.
- Added a limitation note explaining that the calculator does not estimate savings from response caching.
- I did not build a separate estimator for weather-related traffic because that would require workload-specific usage information.

---

## 2. Broadcasting Company — Dibyansh Singh

**Role:** Startup owner  
**Company stage:** Seed  
**Approx. monthly LLM spend:** Around $1–$1.50 or less per month.  
**Date / format:** [Add date] · Phone call · [Add duration]

### What I learned

- They have a document-based chatbot, but customers generally prefer calling rather than using the chatbot.
- Their main concern is answer accuracy, not reducing LLM costs.
- They compared different models and chose Llama because it was popular and suited their needs for understanding queries and explaining answers.
- They initially tried local models but switched to cloud APIs because of hardware limitations.
- They also limit the number of retrieved document chunks to manage the context sent to the model.

### Customer statements

- “People prefer calling rather than using the chatbot.”
- “My main concern is answer accuracy, not cost.”
- “I chose Llama because it is popular and good at understanding and explaining things.”

### What surprised me

Their LLM spending is already very low, and reducing costs is not their main concern. Their bigger challenge is getting accurate answers and encouraging customers to use the chatbot.

### What I changed in my product

- Added output-token limits and retrieved-context limits to the calculator's limitations section.
- This conversation reminded me that cost optimization is not necessarily the biggest problem for every LLM application.

---

## 3. SaaS Startup — Waqar Hussain

**Role:** Works at a SaaS startup  
**Company stage:** seed  
**Approx. monthly LLM spend:**  Around $1-$2 per month.
**Date / format:** 21-12-2026 · Phone call · 15min.

### What I learned

- They use a RAG-based system mainly for customer support and currently use DeepSeek for its affordability and response quality.
- They are unsure when to switch from larger models to smaller models because they worry about incorrect answers from cheaper models.
- They use LangSmith for observability and are unaware of how much they could save through batch processing.

### Customer statements

- “We are worried cheaper models will produce incorrect answers.”
- “I wouldn't trust the tool without testing the recommended model.”
- “We don't know when to switch from GPT-4 to a smaller model.”

### What surprised me

Even when cheaper models could reduce costs, they would not switch without first testing whether the recommended model could maintain answer quality.

### What I changed in my product

- Added explanations for why a particular model is recommended.
- Focused on showing potential savings while making it clear that recommendations should be tested before switching.

## Overall Takeaways

1. LLM spending can depend on traffic patterns, weather conditions, repeated requests and the amount of context sent to the model.
2. Hardware limitations can influence the decision to use local models or cloud APIs.
3. Some applications are more concerned about answer accuracy than reducing LLM costs.
4. Not every workload has significant cost-saving opportunities, so the calculator should show realistic results rather than force savings recommendations.

