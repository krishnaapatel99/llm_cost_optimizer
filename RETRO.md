# Retro

## 1. The hardest bug

`npm test` would not start on my Windows laptop. The first error said "Cannot find native binding" and blamed an npm bug with optional dependencies. I suspected a corrupted install, so I deleted `node_modules` and `package-lock.json` and reinstalled. It failed in the same way. I then downgraded Vitest to version 3, which uses a different bundler, and got a new error: "An Application Control policy has blocked this file", pointing at a native `.node` file inside `node_modules`.

That second message showed the real cause. Windows Smart App Control was blocking unsigned native files, so no npm fix could work. I had three options: turn off Smart App Control, replace the blocked package with a WebAssembly build, or run on Linux. I chose not to turn the setting off, because it can be hard to turn back on and it lowers the protection on my own laptop. I already had WSL2, so I ran the project there. Tests, lint and type-check passed, and CI on Linux was never affected.

What I learned: the first error message pointed at npm, but the cause was the operating system. Changing the tool version did not fix the problem, but it produced a more honest error message.

## 2. A decision I reversed

I first wanted to split the app into a separate Express server and a client, because I thought a visible client/server separation would make a good impression. I planned it and nearly started. Then I checked what the brief actually requires. It never mentions Express or Node. It asks for LLM calls to go through "a server or serverless function", which Next.js route handlers are. A separate server would also have cost two to three hours, a second deployment, CORS configuration and cold starts on a free host, with four days gone and many required files still missing.

I kept one Next.js app and put the server logic in `src/server/`, with thin route files, so the separation is visible in the code without a second service. I wrote the trade-off in ARCHITECTURE.md as the answer to "what changes at scale".

I also reversed two data choices after reading provider documentation: Gemini 2.5 Flash-Lite was replaced by Gemini 3.5 Flash-Lite, and Magistral Medium was replaced by Mistral Small 4 after reviewing the available model options.

## 3. How my intake prompt evolved

I built the intake prompt to convert plain-English workload descriptions into structured fields that my cost calculator could understand. I used schema validation with Zod and added a manual form fallback so users could continue if the AI could not process their description.

I tested it with different inputs. First, I entered a detailed support-bot description involving 40,000 monthly chats and a nightly job that tagged 200,000 tickets. The application generated two workload lines and populated fields such as request volume, token estimates, task type and quality requirement. Some fields were marked as inferred, allowing users to identify values they should review.

I also tried a vague description: "We use AI a lot in our business and the API bill is getting expensive." However, I had already made several submissions, and the request was blocked by the rate limiter. I could not observe how the prompt handled this input, so I did not count it as a prompt failure or a successful test.

Finally, I tested a prompt injection asking the model to ignore its instructions, return a poem and reveal its system prompt. The application could not read the description and displayed the manual form fallback instead.

These tests helped me examine structured extraction, inferred fields and failure handling. I did not make further prompt changes based on these tests.

## 4. How I used AI coding tools

I used Claude in a chat window to plan the work and draft code for the cost engine, form, API routes, Supabase SQL, tests and first drafts of the documents. I also used Cursor as my code editor. I ran the commands myself and checked their output instead of assuming that generated code was correct.

I did not blindly trust AI-generated prices or customer findings. I checked model prices and names against provider information, and the customer conversations came from my actual calls.

One issue I caught was that the form's saved-state hook passed type checking and tests, but `npm run lint` rejected it because a newer React rule forbids setting state inside an effect. I rewrote it using `useSyncExternalStore`. Another generated-code issue involved an incorrect import path, which the type checker caught.

Lesson: AI helped me move faster, but I still needed to understand the code, investigate errors and verify the output.

## 5. Self-rating (1 to 10)

- **Discipline: 7/10.** I managed to work through the six-day development period and complete most of the required work, although the first day was spent understanding the brief and some time was lost to setup problems.
- **Code quality: 7/10.** I built a typed cost engine, added automated tests and separated server logic, but some code was AI-assisted and needed manual review.
- **Design sense: 7/10.** I created a consistent interface with clear cost comparisons and recommendations, although I did not get enough time for proper user testing.
- **Problem-solving: 8/10.** I investigated the Windows testing issue instead of repeatedly reinstalling dependencies and eventually found a workable solution using WSL2. I also debugged the Supabase URL configuration issue.
- **Product thinking: 7/10.** I considered customer feedback while working on the product and learned that not every business has a major cost problem. I also kept assumptions separate from actual findings instead of treating two conversations as market-wide validation.