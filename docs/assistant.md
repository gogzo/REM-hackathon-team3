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

The assistant calls Google Gemini (the Gemini API, `generateContent` with function calling) from the server, through Laravel's HTTP client. No extra package is needed. The browser never sees the key.

1. Create a Gemini API key at <https://aistudio.google.com/apikey>.
2. **Turn on billing for that key's Google Cloud project** (<https://aistudio.google.com/billing>). Some projects have no free tier; without billing every request fails with `403 PERMISSION_DENIED: The Gemini API free tier is not available for this project`.
3. Put the key in `.env` (never in `.env.example`, never committed):

   ```dotenv
   GEMINI_API_KEY=...
   ASSISTANT_MODEL=gemini-flash-latest   # optional, this is the default
   ```

   To check the key and see which models it can use:

   ```bash
   curl -H "x-goog-api-key: $GEMINI_API_KEY" https://generativelanguage.googleapis.com/v1beta/models
   ```

3. Clear the config cache if you use one, then start the app as usual:

   ```bash
   php artisan config:clear
   npm run build          # or: npm run dev
   php artisan serve
   ```

Without a key the portal works normally; the assistant answers "The assistant is not available right now" and the reason is written to `storage/logs/laravel.log` (`assistant.unavailable`).

### Settings

| `.env` | Default | Meaning |
|---|---|---|
| `GEMINI_API_KEY` | empty | Server-side Gemini API key. Never commit it. |
| `ASSISTANT_MODEL` | `gemini-flash-latest` | The Gemini model. `gemini-flash-latest` follows Google's newest Flash model; pin a version (for example `gemini-2.5-flash`) if you want answers that do not change when Google updates it. |
| `PORTAL_DEMO` | `true` | When true the assistant says the figures are demo data, exactly like the rest of the portal. |

Limits: 20 messages per minute per investor, 1,000 characters per message, 8 model steps (tool calls included) per message, the last 20 messages kept as context.

## How it works

```
Browser (AssistantPanel.jsx)
  POST /portal/assistant { message, current_page }
        │
        ▼
AssistantController ── Assistant (tool loop, history in the session)
                          │            │
                          │            └── GeminiChatModel → Gemini API (generateContent)
                          ▼
                     AssistantTools (scoped to auth()->user())
                       get_my_plan · list_categories · list_projects · get_project
                       get_latest_updates · simulate_plan · prepare_plan_draft · open_page
                          │
                          ├── PlanCalculator  (same figures as the portal)
                          └── PlanRules       (same validation as "Send the plan")
```

- **Model**: `ChatModel` is a small provider-neutral interface; `GeminiChatModel` is bound to it in `AppServiceProvider`. Swapping providers means writing one class.
- **System prompt**: `resources/prompts/assistant.txt`. The fixed instructions come first so Gemini's implicit cache can reuse them; the investor's facts (name, language, capital, plan status, demo mode, today, current page) are added after them on every request by `Assistant::system()`.
- **Tools** never take a user id or plan id: they always act for the signed-in investor. They return no admin notes, reviewer, audit log or other investors' data. There is no tool to send a plan, change capital or change the profile.
- **Plan rules** live in `app/Services/PlanRules.php`, used by both `SavePlanRequest` and the assistant, so a what-if reports exactly the errors the plan page would.
- **Pre-filling**: `prepare_plan_draft` returns a `draft` action. The panel stores it in `sessionStorage` and opens the plan page; `usePlanDraft` reads it into the form. Each pre-fill is written to the audit log as `assistant.draft_prepared`.
- **Refusals**: if Gemini's safety filters block a prompt or an answer, the investor sees a short, calm message.
- **Errors**: rate limits and server errors are retried twice; after that, or on any other error (bad key, billing, quota), the investor gets HTTP 503 with a localized message and the details go to the log only.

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

The model is replaced by a scripted fake (`tests/Feature/AssistantTest.php`), and `tests/Feature/GeminiChatModelTest.php` fakes Google's API to check the request shape, function calls, refusals and errors, so the tests make no API calls. They cover the tool scoping, the shared plan rules, locked money, the draft action and its audit entry, refusals, the step limit, validation and access control.

## Before real investors use it

As with the rest of the portal (see [data-integrity.md](data-integrity.md)): REM management and a legal/compliance adviser should approve the assistant's wording (`resources/prompts/assistant.txt` and the `assistant.*` strings in `lang/*.json`) before it is switched on for real investors.
