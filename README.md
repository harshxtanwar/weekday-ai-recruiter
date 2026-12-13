# Screenpilot

AI co-pilot for recruiter phone screens, built for Weekday's RPS team (founder's office work trial, Part 2).

**Live:** https://weekday-ai-recruiter.vercel.app · **App:** `/app` · **Admin:** toggle in the header · **PRD + design:** `/doc`

A caller phones candidates who replied "interested" and collects the 15-question IC (info call) for the client.
Screenpilot writes the call script, records and transcribes the call, fills the IC sheet from the whole call when it ends,
writes the summary and status, attaches resumes that arrive by email, and lets an admin check every caller's work.

---

## Contents
1. [Try it](#try-it)
2. [High-level design](#high-level-design)
3. [Low-level design](#low-level-design)
4. [Data model](#data-model)
5. [One call, step by step](#one-call-step-by-step)
6. [API](#api)
7. [AI: prompts, guardrails, cost](#ai-prompts-guardrails-cost)
8. [Run locally](#run-locally)
9. [Project layout](#project-layout)
10. [Decisions and trade-offs](#decisions-and-trade-offs)
11. [Next 2 weeks](#next-2-weeks)

---

## Try it

| Flow | Where | What to do |
|---|---|---|
| Live call co-pilot | `/app` → **Arjun Rathore** | **▶ Play demo call** (real audio + synced transcript). When it ends the IC sheet fills; click **Wrap up the call**. |
| Your own call | any "To be called" candidate | **Write the call script** → **Start call** (Chrome, mic) → **End call**. The sheet fills from the whole call. |
| Real calls | `/app` → *Completed all info* | 8 calls from the work trial, de-identified: transcript, IC sheet with quotes, AM summary, fit score. |
| Resume agent | `/app` → **Rohan Kapoor** | **Simulate the candidate's email**: the agent matches the sender and attaches the PDF. |
| Admin | header **Admin** toggle | Per-caller conversion, answers matching the call, contradictions, AI cost; QA any call. |

Before a demo: `npm run demo:reset` (data is stamped "today"; the demo call runs once).

**Data.** Arjun and Rohan are synthetic (they drive the demo call and the email flow). Every other candidate in Harshwardhan's queue is a real work-trial call with names, phones, emails, links and photos replaced; resume PDFs were edited in place. Priya, Rakesh and Ananya are synthetic callers for the admin view.

---

## High-level design

```mermaid
flowchart LR
  subgraph Browser["Caller's browser"]
    UI["Queue · call screen · admin<br/>React (Next.js)"]
    STT["Speech → text<br/>Web Speech API"]
    REC["Call recording<br/>MediaRecorder"]
  end
  Mail["Email inbox<br/>inbound webhook"]

  subgraph App["Screenpilot app · Next.js on Vercel"]
    Pages["Screens<br/>/app · /app/c/[id] · /app/admin"]
    API["API routes<br/>/api/candidates/:id/*"]
    SVC["Services + rules<br/>CandidateService · ScreeningAI<br/>ResumeAgent · MetricsService · domain/"]
  end

  PG[("Neon Postgres<br/>5 tables")]
  Blob[("Vercel Blob (private)<br/>resume PDFs, call audio")]
  Claude["Claude API<br/>claude-sonnet-5-5"]

  UI -->|opens| Pages
  UI -->|clicks, transcript, audio| API
  Mail -->|POST /api/inbound/email| API
  API --> SVC
  Pages -->|read| PG
  SVC -->|SQL| PG
  SVC -->|files| Blob
  SVC -->|prompts, JSON schema| Claude
```

- Speech-to-text and recording run in the browser, so they cost nothing.
- One stateless app is enough at ~500 calls a day; the layers inside are separate, so any of them can be split out later.
- Every Claude call goes through one class and is logged with tokens, cost and latency.

---

## Low-level design

```mermaid
flowchart TB
  R["API routes<br/>app/api/**/route.ts<br/>parse → one service call → JSON"]
  subgraph Services
    CS["CandidateService<br/>create · prep · extract · summarize · audit · setStatus"]
    AI["ScreeningAI<br/>only class that calls Claude"]
    RA["ResumeAgent<br/>parse · handle · sweep"]
    MS["MetricsService<br/>forCaller · team"]
  end
  D["domain/ (pure, unit tested)<br/>ic.ts: write-up, hike %, sopStatus, amSummary<br/>evidence.ts: quote check, merge<br/>talk-track.ts: script progress"]
  subgraph Repositories
    CR["CandidateRepository"]
    JR["JobRepository"]
    EL["EventLog"]
    RR["RecordingRepository"]
    AU["AiUsageRepository"]
    FS["FileStore"]
  end
  R --> CS & RA & MS
  CS --> AI & D & CR & JR & EL & RR & FS
  AI --> AU & FS
  RA --> CR & EL & FS & D
  MS --> CR & EL & AU
```

| Layer | Rule |
|---|---|
| Routes (`src/app/api`) | No logic. Parse input, call one service method, map errors in `server/http.ts`. |
| Services (`src/server/services`) | The use cases. Depend on repositories and `ScreeningAI` through constructor injection. |
| `ScreeningAI` | The only code that talks to Claude: builds prompts, validates the JSON against a Zod schema, logs usage. Change the model in one line. |
| Repositories (`src/server/repositories`) | The only code that writes SQL. |
| Domain (`src/domain`) | Pure functions, no I/O: IC template, hike %, SOP status, account-manager summary, quote check. Unit tested. |
| `server/container.ts` | Composition root: every class is created and wired once. |

**What happens when…**

| Trigger | Path |
|---|---|
| Caller opens a candidate and clicks **Write the call script** | `POST /prep` → `CandidateService.prep()` → `ScreeningAI.prep()` (JD + resume PDF) → saved on the candidate |
| The call ends | `POST /recordings` → `FileStore.save()`; `POST /extract` → `ScreeningAI.extract()` → `evidence.mergeExtracted()` (quote check, caller edits win) → saved |
| Caller clicks **Wrap up the call** | `POST /summary` → `ScreeningAI.summarize()` → `sopStatus()` decides the status in code → `EventLog` |
| A candidate emails a resume | `POST /api/inbound/email` → `ResumeAgent.handle()` → newest PDF only → `FileStore.save()` → status moves on if the IC is complete |
| Scheduled sweep | `POST /api/agents/resume-sweep` → `ResumeAgent.sweep()` over every "Resume follow up" candidate |

---

## Data model

```mermaid
erDiagram
  jobs ||--o{ candidates : "job_id"
  candidates ||--o{ recordings : "candidate_id"
  candidates ||--o{ events : "candidate_id"
  candidates ||--o{ ai_calls : "candidate_id"
  jobs {
    serial id PK
    text company
    text role
    text location
    text jd
    jsonb extra_questions
  }
  candidates {
    serial id PK
    int job_id FK
    text caller
    text name
    text status "1 of 9 SOP statuses"
    text resume_path "Blob path"
    jsonb prep "call script"
    text transcript
    jsonb answers "value + quote + source"
    jsonb summary "fit, flags, next step"
    jsonb audit "admin QA"
  }
  recordings {
    serial id PK
    int candidate_id FK
    text path "Blob path"
    int duration_sec
  }
  events {
    serial id PK
    int candidate_id FK
    text type "call_started, status, resume, wrapup"
    text detail
    timestamptz created_at
  }
  ai_calls {
    serial id PK
    int candidate_id FK
    text step "prep, extract, summary, audit"
    text model
    int input_tokens
    int output_tokens
    numeric cost_usd
  }
```

- Answers are JSON because every client adds its own questions. Each answer is `{ value, evidence, source }`: the quote it came from, and whether the AI or the caller wrote it.
- `events` drives the timeline and every daily metric (dials, conversion, wrap-up time).
- `ai_calls` gives cost per candidate and, joined to `candidates.caller`, cost per caller.
- Files live in private Blob; rows store only the path. Files are served through the API with HTTP range support.

---

## One call, step by step

```mermaid
sequenceDiagram
  participant B as Caller's browser
  participant A as Screenpilot API
  participant C as Claude
  participant S as Postgres / Blob
  B->>A: POST /prep
  A->>C: JD + resume → call script
  A->>S: save script
  Note over B: During the call: speech → text and recording in the browser. No AI.
  B->>A: End call: POST /recordings, POST /extract
  A->>S: audio → Blob, recordings row
  A->>C: whole transcript → answers with quotes (JSON)
  A->>A: code: is each quote in the transcript? caller edits win
  A-->>B: IC sheet filled; caller checks and edits
  B->>A: Wrap up: POST /summary
  A->>C: resume + JD + answers → fit, flags, next step
  A->>A: status set by sopStatus() in code
  A->>S: save summary, log event
```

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

**Calls per candidate:** 3, none during the call: call script (before), IC fill (after), summary (wrap-up). Admin QA is a fourth, on demand.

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
