# REM Помошник (REM Assistant)

A chat assistant inside the investor portal. It explains the investor's capital, plan and the figures on every page, compares projects, runs what-if simulations and can pre-fill the plan form. It never sends a plan, never moves money and never gives personal investment advice.

## Using it

1. Sign in as an investor (for example `investor@rem.test` / `password`).
2. Press **Прашај го помошникот / Ask the assistant** in the top bar (on phones it is the speech-bubble icon).
3. Ask in Macedonian or English. Examples:
   - "Како стои мојот план?" / "How is my plan?"
   - "What if I put 50% in construction?"
   - "Compare my plan with an equal split."
   - "What's new in my projects?"
   - "Why can't I lower the amount in this project?"
4. When you have decided on a split, ask the assistant to fill it in. The plan page opens with your choices. **Nothing is sent until you press "Испрати го планот / Send the plan" yourself.**

The conversation is kept for the session (it survives a page reload). The circular-arrows button starts a new conversation.

What it will not do: send the plan, change the capital or the profile, tell you what to invest in, promise returns, or show anything about other investors. For those it points you to your REM representative.

## Setting it up

The assistant calls a language model from the server through Laravel's HTTP client (no extra package). The browser never sees the key. Two services are supported; choose one with `ASSISTANT_PROVIDER`.

**Groq (default, has a free tier)**

1. Sign in at <https://console.groq.com> and create a key under **API Keys**.
2. Put it in `.env` (never in `.env.example`, never committed):

   ```dotenv
   ASSISTANT_PROVIDER=groq
   GROQ_API_KEY=gsk_...
   GROQ_MODEL=openai/gpt-oss-120b   # optional, this is the default
   ```

   To check the key and see the models it can use:

   ```bash
   curl -H "Authorization: Bearer $GROQ_API_KEY" https://api.groq.com/openai/v1/models
   ```

   **Free-tier limits.** Every chat model on Groq's free tier allows about 8,000 tokens per minute and 200,000 per day. One question uses roughly 3,000–5,000 tokens per model request, and a question that needs data makes two or three requests. In practice: an answer takes a few seconds, sometimes 15–40 s when the assistant has to wait for the minute to reset, and several questions in quick succession get "The assistant is busy right now… ask again in a minute". About 40–60 questions fit in a day. For real use, upgrade the Groq organization (console.groq.com → Settings → Billing) or switch service.

**Google Gemini (alternative)**

1. Create a key at <https://aistudio.google.com/apikey>.
2. Make sure the key's project has the free tier or billing. Some projects, including school accounts, have no free tier; there every request fails with `403 PERMISSION_DENIED: The Gemini API free tier is not available for this project`.
3. In `.env`:

   ```dotenv
   ASSISTANT_PROVIDER=gemini
   GEMINI_API_KEY=...
   GEMINI_MODEL=gemini-flash-latest   # optional, this is the default
   ```

Then clear the config cache if you use one, then start the app as usual:

   ```bash
   php artisan config:clear
   npm run build          # or: npm run dev
   php artisan serve
   ```

Without a key the portal works normally; the assistant answers "The assistant is not available right now" and the reason is written to `storage/logs/laravel.log` (`assistant.unavailable`).

### Settings

| `.env` | Default | Meaning |
|---|---|---|
| `ASSISTANT_PROVIDER` | `groq` | `groq` or `gemini`. |
| `ASSISTANT_PROMPT` | `compact` | `compact` (`resources/prompts/assistant-compact.txt`: the same rules in about a third of the tokens, to fit free-tier limits) or `full` (`resources/prompts/assistant.txt`). |
| `GROQ_API_KEY` | empty | Server-side Groq API key. Never commit it. |
| `GROQ_MODEL` | `openai/gpt-oss-120b` | The Groq model. It must support tool use. |
| `GROQ_REASONING_EFFORT` | `low` | For `gpt-oss` models: `low`, `medium` or `high`. Reasoning tokens count against the per-minute limit. |
| `GEMINI_API_KEY` | empty | Server-side Gemini API key. Never commit it. |
| `GEMINI_MODEL` | `gemini-flash-latest` | The Gemini model. `gemini-flash-latest` follows Google's newest Flash model; pin a version (for example `gemini-2.5-flash`) if you want answers that do not change when Google updates it. |
| `PORTAL_DEMO` | `true` | When true the assistant says the figures are demo data, exactly like the rest of the portal. |

Limits: 20 messages per minute per investor, 1,000 characters per message, 8 model steps (tool calls included) and 45 seconds per message (after that the investor is asked to try again), 20 messages kept in the session of which the last 10 go to the model (earlier answers shortened to 1,200 characters).

## How it works

```
Browser (AssistantPanel.jsx)
  POST /portal/assistant { message, current_page }
        │
        ▼
AssistantController ── Assistant (tool loop, history in the session)
                          │            │
                          │            └── GroqChatModel   → Groq API (chat completions)
                          │                or GeminiChatModel → Gemini API (generateContent)
                          ▼
                     AssistantTools (scoped to auth()->user())
                       get_my_plan · list_categories · list_projects · get_project
                       get_latest_updates · simulate_plan · prepare_plan_draft · open_page
                          │
                          ├── PlanCalculator  (same figures as the portal)
                          └── PlanRules       (same validation as "Send the plan")
```

- **Model**: `ChatModel` is a small provider-neutral interface; `AppServiceProvider` binds `GroqChatModel` or `GeminiChatModel` to it according to `ASSISTANT_PROVIDER`. Adding another service means writing one class.
- **System prompt**: `resources/prompts/assistant-compact.txt` by default, or the full `resources/prompts/assistant.txt` (`ASSISTANT_PROMPT`). The fixed instructions come first and never change, so the services can reuse them between requests; the investor's facts (name, language, capital, plan status, demo mode, today, current page) are added after them on every request by `Assistant::system()`.
- **Tools** never take a user id or plan id: they always act for the signed-in investor. They return no admin notes, reviewer, audit log or other investors' data. There is no tool to send a plan, change capital or change the profile.
- **Plan rules** live in `app/Services/PlanRules.php`, used by both `SavePlanRequest` and the assistant, so a what-if reports exactly the errors the plan page would.
- **Pre-filling**: `prepare_plan_draft` returns a `draft` action. The panel stores it in `sessionStorage` and opens the plan page; `usePlanDraft` reads it into the form. Each pre-fill is written to the audit log as `assistant.draft_prepared`.
- **Refusals**: if the service's content filter blocks a prompt or an answer, the investor sees a short, calm message.
- **Tool calls written as text**: if the model writes a call such as `open_page({"page":"plan"})` into its answer instead of making it, the server removes it; a written `open_page` still becomes its link button, and nothing else written that way is run.
- **Rate limits**: Groq waits up to 20 s when the service says when its limit resets; a rate limit that remains is shown as "busy, ask again in a minute".
- **Errors**: rate limits and server errors are retried twice (with Groq, also a tool call it could not parse); after that, or on any other error (bad key, billing, quota), the investor gets HTTP 503 with a localized message and the details go to the log only.

### Routes

| Method | Path | |
|---|---|---|
| `GET` | `/portal/assistant` | The conversation so far |
| `POST` | `/portal/assistant` | Send a message → `{ reply, actions[] }` |
| `DELETE` | `/portal/assistant` | New conversation |

All three are in the `auth, role:investor` group.

### Tests

```bash
php artisan test --filter=AssistantTest
```

The model is replaced by a scripted fake (`tests/Feature/AssistantTest.php`), and `tests/Feature/GroqChatModelTest.php` and `GeminiChatModelTest.php` fake the Groq and Google APIs to check the request shape, function calls, refusals and errors, so the tests make no API calls. They cover the tool scoping, the shared plan rules, locked money, the draft action and its audit entry, refusals, the step limit, validation and access control.

## Before real investors use it

As with the rest of the portal (see [data-integrity.md](data-integrity.md)): REM management and a legal/compliance adviser should approve the assistant's wording (`resources/prompts/assistant.txt` and the `assistant.*` strings in `lang/*.json`) before it is switched on for real investors.
