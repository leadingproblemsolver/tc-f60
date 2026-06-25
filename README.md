# TraceCrumb First-60

TraceCrumb First-60 helps SRE/DevOps teams know where to look first in a P1 by turning live incident symptoms plus prior incident memory into a first diagnostic branch.

## Product flow

```text
Landing page → Supabase Auth → Auth-gated app
```

- **Landing:** public hero, value wedge, proof metric, demo CTA, dark/light toggle.
- **Auth:** email/password sign in or sign up through Supabase Auth.
- **App:** authenticated incident capture, recommendation generation, incident memory, and outcome tagging.
- **Demo:** `?demo=1` opens a no-signup distribution demo with source-channel telemetry.

## Core loss-aversion wedge

- **Pain:** SRE/DevOps responders improvise from memory during the first 60 seconds of an incident.
- **Loss prevented:** wrong first branch, duplicated debugging, longer MTTR, weaker postmortems.
- **Proof metric:** first-action success rate + time-to-resolution minutes.

## Included

- Vite + React deployable MVP.
- Landing page component with hero content.
- Landing → auth → app routing flow without adding routing overhead.
- Dark/light mode toggle with `localStorage` persistence.
- Supabase Auth integration.
- Supabase Postgres/RLS schema: `supabase/schema.sql`.
- Shared Edge Function: `supabase/functions/ai-orchestrator/index.ts`.
- Branch-specific OpenAI and Gemini API fallback env vars.
- Heuristic fallback when neither provider is configured or available.
- Static ship tests: `scripts/static-ship-tests.mjs`.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill `.env.local` with browser-safe Supabase values:

```bash
VITE_SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
VITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
VITE_AI_FUNCTION_NAME="ai-orchestrator"
```

Do **not** put OpenAI or Gemini API keys in frontend env vars.

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. Enable Email/Password auth in Supabase Auth settings.
4. Deploy the Edge Function:

```bash
supabase functions deploy ai-orchestrator
```

5. Set server-side secrets:

```bash
supabase secrets set TRACECRUMB_FIRST60_OPENAI_API_KEY="sk-..."
supabase secrets set TRACECRUMB_FIRST60_GEMINI_API_KEY="..."
```

Optional global fallback secrets:

```bash
supabase secrets set OPENAI_API_KEY="sk-..."
supabase secrets set GEMINI_API_KEY="..."
```

## Validation commands

```bash
npm run test
npm run build
```

`npm run test` verifies branch consistency, required files, demo telemetry hooks, Supabase safety fallback, and absence of server-side AI secrets in the client app.

## Distribution motion

Drop the First-60 demo into live SRE/DevOps pain threads. Convert only when a responder confirms the loss is real and wants to run the workflow against their own incident history.

## Non-negotiable validation gate

Do not scale distribution unless the target user confirms that the first-branch loss is real and the proof metric moves.
