# Screenpilot

AI co-pilot for recruiter phone screens, built for Weekday's RPS team (founder's office work trial, Part 2).

**Demo video (4:25, narrated):** [docs/screenpilot-demo.mp4](docs/screenpilot-demo.mp4) · **Live:** https://weekday-ai-recruiter.vercel.app · **App:** `/app` · **Admin:** toggle in the header · **One-page PRD:** `/prd` · **Design doc:** `/doc`

A caller phones candidates who replied "interested" and collects the 15-question IC (info call) for the client.
Screenpilot writes the call script, records and transcribes the call, fills the IC sheet from the whole call when it ends,
writes the summary and status, attaches resumes that arrive by email, and lets an admin check every caller's work.

---

## Contents
1. [Try it](#try-it)
2. [The story in one page](#the-story-in-one-page)
3. [High-level design](#high-level-design)
4. [Low-level design](#low-level-design)
5. [Data model](#data-model)
6. [One call, step by step](#one-call-step-by-step)
7. [API](#api)
8. [AI: prompts, guardrails, cost](#ai-prompts-guardrails-cost)
9. [Run locally](#run-locally)
10. [Project layout](#project-layout)
11. [Decisions and trade-offs](#decisions-and-trade-offs)
12. [Next 2 weeks](#next-2-weeks)
13. [Target architecture](#target-architecture)

---

## Try it

| Flow | Where | What to do |
|---|---|---|
| Live call co-pilot | `/app` → **Arjun Rathore** | **▶ Play demo call** (real audio + synced transcript). When it ends, the IC sheet fills and the summary for the account manager (fit score, red flags, next step, status) appears at the top of the sheet. |
| Your own call | any "To be called" candidate | **Write the call script** → **Start call** (Chrome, mic) → **End call**. The sheet fills from the whole call. |
| Real calls | `/app` → *Completed all info* | 8 calls from the work trial, de-identified: transcript, IC sheet with quotes, AM summary, fit score. |
| Resume agent | `/app` → **Rohan Kapoor** | **Simulate the candidate's email**: the agent matches the sender and attaches the PDF. |
| Admin | header **Admin** toggle | Per-caller conversion, answers matching the call, contradictions, AI cost; QA any call. |

Before a demo: `npm run demo:reset` (data is stamped "today"; the demo call runs once).

**Data.** Arjun and Rohan are synthetic (they drive the demo call and the email flow). Every other candidate in Harshwardhan's queue is a real work-trial call with names, phones, emails, links and photos replaced; resume PDFs were edited in place. Priya, Rakesh and Ananya are synthetic callers for the admin view.

---

---

## The story in one page

The same diagrams as the [Design doc](https://weekday-ai-recruiter.vercel.app/doc) page, with more detail for developers.

### 1. How screening works today

![How screening works today](docs/img/01-flow-today.png)

A client shares a role; Weekday finds candidates in its own database, reaches out by email and WhatsApp, and a caller phones everyone who replies "interested". The amber steps are manual. Observed across 8 live screens during the work trial: the call itself is ~7 minutes, but prep and write-up add ~5 minutes per candidate, and resumes have to be chased by hand.

### 2. Problems

![Problems](docs/img/02-problems.png)

### 3. Solution: where Screenpilot plugs in

![Solution](docs/img/03-flow-solution.png)

![What changes in steps 4-6](docs/img/03b-solution-steps.png)

Screenpilot takes over steps 4-6. The caller still makes the call (candidates ask questions back, and key answers come out in follow-ups), but everything around the call is automated.

### 4. Automations

![Automations](docs/img/04-automations.png)

| Automation | Trigger | Code |
|---|---|---|
| Resume agent | Every reply (email webhook) + a sweep over every "Resume follow up" profile | `ResumeAgent.handle()`, `ResumeAgent.sweep()` |
| Call script | Caller clicks *Write the call script* (or *Add & prep the call*) | `CandidateService.prep()` → `ScreeningAI.prep()` |
| IC fill | The call ends (after the browser delivers the last words) | `CandidateService.extract()` → `ScreeningAI.extract()` → `evidence.mergeExtracted()` |
| Summary | Automatically, right after the IC fill (or *Update summary* after edits) | `CandidateService.summarize()` → `sopStatus()` |
| QA check | Admin clicks *Check against the call* | `CandidateService.audit()` → `ScreeningAI.audit()` |

### 5. AI cost per candidate

![AI cost](docs/img/05-ai-cost.png)

Measured from the `ai_calls` table on a demo call. AI never runs during the call; it runs three times per candidate. The first version refreshed answers every 20 seconds on a larger model (₹24 on a 2-minute call). Haiku 5.5 was tested side by side and rejected: it missed an "offer in hand" on a real call.

### 6. Impact

![Impact](docs/img/06-impact.png)

From the team: 40 candidates per caller a day, from 50-60 dials, 5-7 callers, caller pay ₹10-25k + ₹5-10k bonus a month. Freeing ~4 minutes per candidate takes a caller from 40 to ~55 a day: 5 callers cover what 7 do today. Admins and account managers see each caller's progress, conversion and data quality live.

---

## High-level design

![High-level design](docs/img/07-hld.png)

**How to read it, left to right.**

1. **Caller's browser.** The React UI (queue, call screen, admin). Speech-to-text uses the browser's Web Speech API and the call is recorded with MediaRecorder, so neither costs anything or needs a server.
2. **Email inbox.** Candidate replies arrive as a JSON webhook (`POST /api/inbound/email`, Postmark format, guarded by `INBOUND_SECRET`).
3. **Screenpilot app (one Next.js app on Vercel).**
   - *Screens* are server-rendered pages that read straight from Postgres.
   - *API routes* receive every click, transcript, audio upload and email, and hand each one to a single service method.
   - *Services + rules* hold all the logic. The AI agents (call script, IC fill, summary, QA, resume agent) live here, alongside plain-code rules for hike %, status and the write-up.
4. **Database.** Neon Postgres, 5 tables (see Data model).
5. **File storage.** A private Vercel Blob store for resume PDFs and call audio. Rows keep only the path; files are streamed through the API with HTTP range support, so recordings seek properly.
6. **Claude.** `claude-sonnet-5-5` through the Anthropic SDK, with JSON output validated against a Zod schema. Every call is logged with tokens, cost and latency.

**Why one app and not microservices:** ~500 calls a day is small. The layers inside are separated by interfaces (see LLD), so any part can move out later without a rewrite.

## Low-level design

![Low-level design](docs/img/08-lld.png)

**Layers, top to bottom.**

| Layer | Files | Rule |
|---|---|---|
| Routes | `src/app/api/**/route.ts` | No logic. Parse input, call one service method, return JSON. Errors are mapped once in `server/http.ts` (not found → 404, Anthropic rate limit → 429, etc.). |
| Services | `src/server/services/*` | The use cases. `CandidateService` runs each step of a screen; `ResumeAgent` handles resumes; `MetricsService` defines every number on the queue and admin pages. |
| `ScreeningAI` | `src/server/services/ScreeningAI.ts` | The only class that calls Claude. Builds prompts, attaches the resume PDF as a document, validates output with Zod, logs usage to `AiUsageRepository`. The model is set per step in one place. |
| Rules | `src/domain/*` | Pure functions, unit tested: the team's write-up template, hike % (CTC = fixed + variable), required questions, `sopStatus()`, `amSummary()`, quote check and merge (`evidence.ts`). |
| Repositories | `src/server/repositories/*` | The only code that writes SQL: candidates, jobs, events, recordings, AI usage. |
| Storage | `src/server/storage/FileStore.ts` | Blob read/write and range responses. |
| Wiring | `src/server/container.ts` | Composition root: every class is created once and injected. Swapping Postgres or the AI provider is a change in one file. |

The bottom row of the diagram traces four real triggers through the layers.

## Data model

![Data model](docs/img/09-data-model.png)

Read it from left to right: **one job → many candidates → many recordings, events and AI calls**.

- `jobs`: one row per client role, with the JD and the client's extra screening questions (`jsonb`).
- `candidates`: everything about one screen. `job_id` links to the role; `caller` says whose queue it is in. The call script (`prep`), `transcript`, `answers`, `summary` and admin `audit` are stored on the row. `answers` is JSON because every client adds its own questions; each answer is `{ value, evidence, source }`: the value, the exact quote from the call, and whether the AI or the caller wrote it.
- `recordings`: one row per call recording; the audio itself is in Blob.
- `events`: every action (call started/ended, status change, resume received, wrap-up seconds). The timeline and all daily metrics are queries over this table.
- `ai_calls`: tokens, cost and latency of every Claude request. Cost per caller = `ai_calls` joined to `candidates` on `candidate_id`, grouped by `caller`.

Indexes: `candidates(caller, status)`, `candidates(lower(email))` for the resume agent's sender match, `events(candidate_id, created_at)`.

## One call, step by step

![One call, step by step](docs/img/10-call-sequence.png)

1. **Before the call.** `POST /prep`: Claude reads the JD and the resume PDF and returns a snapshot, career gaps with dates, client questions and a numbered talk track. Saved on the candidate.
2. **During the call.** No AI. The browser transcribes and records; the caller ticks off script steps ("Say next" → *Done*).
3. **Call ends.** The recording is uploaded (`POST /recordings`). Once the browser delivers the final words, `POST /extract` sends the whole transcript; Claude returns each answer with the verbatim quote it came from. Code checks every quote is really in the transcript (else it is flagged "unverified") and never overwrites what the caller typed. The caller checks the sheet.
4. **Summary (automatic).** Right after the IC fill, `POST /summary`: fit score against the JD, green and red flags, next step. The status is decided by `sopStatus()` in code, not by the model; an event is logged for the metrics.

---

## API

All routes are under `src/app/api`. JSON in, JSON out; errors are `{ error }` with a proper status.

| Method | Route | Does | AI |
|---|---|---|---|
| POST | `/api/candidates` | Add a candidate (and a new JD), store the resume | |
| GET | `/api/candidates/:id` | Candidate with job, events, recordings, AI cost | |
| PATCH | `/api/candidates/:id` | Update status, answers, transcript or caller notes | |
| POST | `/api/candidates/:id/prep` | Call script: snapshot, career gaps with dates, talk track | Sonnet |
| POST | `/api/candidates/:id/extract` | Transcript → IC answers with verbatim quotes | Sonnet |
| POST | `/api/candidates/:id/summary` | Fit score, flags, next step; status by SOP rule | Sonnet |
| POST | `/api/candidates/:id/audit` | Admin QA: written answers vs transcript | Sonnet |
| POST | `/api/candidates/:id/call` | Log call started / ended | |
| POST | `/api/candidates/:id/recordings` | Upload call audio (multipart) | |
| GET | `/api/candidates/:id/resume` | Stream the resume PDF | |
| GET | `/api/recordings/:rid` | Stream a recording (range requests) | |
| POST | `/api/inbound/email?secret=` | Email webhook (Postmark format) → resume agent | |
| POST | `/api/agents/resume-sweep` | Run the resume agent over "Resume follow up" | |
| POST | `/api/candidates/:id/simulate-email` | Demo only: replay a queued candidate email | |

---

## AI: prompts, guardrails, cost

**Calls per candidate:** 3, none during the call: call script (before), IC fill (after), summary (right after). Admin QA is a fourth, on demand.

**Guardrails**
- *Quote or nothing:* every answer must carry the words it came from; code checks the quote is in the transcript and flags it if not.
- *Caller wins:* anything the caller typed is never overwritten by the AI.
- *Rules in code, not the model:* CTC = fixed + variable, hike %, required questions and the SOP status are plain functions in `domain/ic.ts`.
- *Structured output:* every response is validated against a Zod schema (`betaZodOutputFormat`); refusals and truncation raise typed errors.
- *Resume agent:* attaches only PDFs from the candidate's own address and only if newer than the one on file; links (Drive, Dropbox) are logged for the caller, never auto-trusted.

**Cost (measured, `ai_calls` table, Claude Sonnet 5.5):** call script ₹2.0 · IC fill ₹1.6 · summary ₹1.6 → **~₹5 per candidate**.
Haiku 5.5 is 20× cheaper and was tested side by side: it missed an "offer in hand" on a real call, invented a career gap and misread a hike reason, so every step stays on Sonnet until an eval set says otherwise.

---

## Run locally

Requirements: Node 22+, a Vercel project with Neon Postgres and a private Blob store, an Anthropic API key.

```bash
npm install
vercel env pull .env.local     # DATABASE_URL, BLOB_READ_WRITE_TOKEN, ANTHROPIC_API_KEY, INBOUND_SECRET
npm run demo:reset             # schema + seed data + resume PDFs, then writes the demo call script
npm run dev                    # http://localhost:3000
npm test                       # unit tests for the domain rules
```

| Script | Does |
|---|---|
| `scripts/setup-db.mjs [--reset]` | Creates the schema and seeds jobs, candidates, events and resume PDFs |
| `scripts/real-data.mjs` | The de-identified work-trial calls: jobs, transcripts, reviewed answers |
| `scripts/enrich-real.mjs [baseUrl]` | One-off: runs IC fill + summary on the real calls and saves the result to `scripts/data/real-ai.json`, so resets cost nothing |
| `scripts/seed-team.mjs` | Synthetic callers for the admin view (one of them writes answers without listening) |
| `scripts/make-demo-audio.mjs` | Builds the demo call audio and its synced transcript timeline |
| `scripts/reset-demo.sh` | `npm run demo:reset`: reseed, then prep candidate 1 |

---

## Project layout

```
src/
  domain/            pure logic, no I/O, unit tested
    ic.ts            IC template, statuses, hike %, SOP status, AM summary, write-up renderer
    evidence.ts      quote check and merge guardrails for AI answers
    talk-track.ts    call-script progress
    pricing.ts       model prices, cost per call
  server/
    container.ts     composition root
    repositories/    Candidate, Job, EventLog, Recording, AiUsage (all SQL lives here)
    services/        CandidateService, ScreeningAI, ResumeAgent, MetricsService
    storage/         FileStore (private Vercel Blob, range responses)
    http.ts          error → HTTP mapping
  app/
    api/**/route.ts  thin handlers
    app/             queue, candidate workspace (useScreen hook + parts/), admin
    doc/             PRD + system design
  components/        diagrams, metrics, admin toggle
tests/               vitest
scripts/             schema, seed, real data, demo audio
```

---

## Decisions and trade-offs

| Decision | Why | Cost of it |
|---|---|---|
| Co-pilot for a human caller, not an AI voice agent | Candidates ask questions back; key answers come out in follow-ups. The slow part is the admin around the call. | Still needs a caller per call |
| One AI pass after the call, not live refresh | Live refresh re-read the whole transcript every 20 s: ₹24 on a 2-min call vs ~₹5 now | No live "missing answers" during the call; the caller ticks the script instead |
| Browser speech-to-text | Free and instant for the prototype | Weak on Hinglish and the far side of a phone call; production moves to Exotel recordings + server STT |
| One Next.js app, layered | Simplest thing that works at this scale; layers keep it splittable | All on one deploy |
| Rules in code | Hike %, status and CTC must be exact and auditable | More code to maintain |

---

## Next 2 weeks
1. Exotel recording webhook → server-side Hinglish speech-to-text for both speakers.
2. Sync layer: one write to the candidate dashboard, structured fields and Airtable status.
3. Follow-up agent on WhatsApp (WATI templates): asks for a call slot and chases resumes.
4. Eval set from audited calls; retest cheaper models against it.
5. Login and roles; PII redaction in transcripts.

## Target architecture

![Target architecture](docs/img/11-target-architecture.png)

1. **Triggers** start work: a candidate reply, an assignment, a click-to-call, a schedule.
2. **Queue**: each trigger becomes an event on a durable queue, so nothing is lost if a step fails and retries are safe (idempotent).
3. **Agents**: one Claude agent per job, each with its own checks. Filled boxes exist in the prototype; dashed ones are next.
4. **Sync layer** writes each result once to every system of record, so no one types the same data twice.
5. **Systems of record** are where the team already works: the candidate dashboard, Airtable, WhatsApp (WATI), the AM queue.

Guardrails across all of it: quote-or-nothing answers, caller edits win, rules in code, 5% of calls QA-checked daily.
