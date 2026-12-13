# Screenpilot: AI co-pilot for recruiter phone screens

Built for the Weekday founder's office work trial (Part 2: "Build an AI recruiter").

- **Live:** https://weekday-ai-recruiter.vercel.app (app at `/app`, PRD at `/prd`, design at `/design`)
- **Demo:** open *Arjun Rathore* → **▶ Play demo call** → **Wrap up the call**. Open *Rohan Kapoor* → **📧 Simulate candidate's email**.
- Dummy data only. No real candidate data.

## What it does

| Brief asks for | Where |
|---|---|
| Take a JD + resume (PDF or text) | `/app/new`; resumes also arrive by email (resume agent) |
| Personalised questions: 15 IC + role-specific + one gap/oddity | Call brief tab + IC sheet |
| Help run the screen | Live call co-pilot: records, transcribes, fills the IC sheet every 20s, shows "Ask next" and what's missing |
| Structured summary vs JD | Fit score, green/red flags, next step, suggested status, write-up in the team's exact format |
| Recruiter view | Queue grouped by status, daily targets (40 dials, 80% conversion) |

**Why a co-pilot and not a voice bot:** on real calls candidates asked questions back and key answers came from follow-ups. The slow part was the admin (4 tools, double entry, write-ups), not the talking.

## Architecture

One Next.js 16 app on Vercel (modular monolith). Every API route is a stateless serverless function.

```
Browser (queue, workspace, Web Speech STT, MediaRecorder)
   │ HTTPS
   ▼
Next.js on Vercel
   ├─ Pages (React Server Components) ── read Postgres directly
   ├─ API routes (serverless) ────────── src/app/api/**
   └─ lib/  ai.ts (Claude) · ic.ts (rules, no AI) · inbound.ts (resume agent) · db.ts · files.ts
   │            │                 │
   ▼            ▼                 ▼
Neon Postgres  Vercel Blob       Claude API (claude-opus-5-5, structured JSON)
(4 tables)     (private files)
Email provider ── webhook ──► /api/inbound/email
```

### Database

| Table | Purpose | Key columns |
|---|---|---|
| `jobs` | one row per client role | company, role, location, jd, extra_questions (jsonb) |
| `candidates` | one row per candidate × role | job_id, name, email, phone, resume_path/resume_text, status, prep (jsonb), transcript, answers (jsonb), summary (jsonb), prior_ic |
| `recordings` | call audio | candidate_id, path (private Blob), duration_sec, source |
| `events` | append-only audit log; timeline + metrics | candidate_id, type, detail, created_at |

### API

| Method | Path | Does |
|---|---|---|
| POST | `/api/candidates` | create candidate (+ job), store resume |
| GET / PATCH | `/api/candidates/:id` | full record / update status, answers, transcript |
| POST | `/api/candidates/:id/prep` | AI: JD × resume → opener, probes, role questions |
| POST | `/api/candidates/:id/extract` | AI: transcript → IC answers with verbatim quotes |
| POST | `/api/candidates/:id/summary` | AI: fit, flags, next step, status |
| POST | `/api/candidates/:id/call` | call started / ended events |
| POST | `/api/candidates/:id/recordings` | upload call audio |
| GET | `/api/candidates/:id/resume` · `/api/recordings/:rid` | stream PDF / audio (range-enabled) |
| POST | `/api/inbound/email?secret=` | email webhook → resume agent |

### AI guardrails (in code)
- Every extracted value must carry a verbatim quote; no quote → no value.
- Quotes are checked against the transcript; misses are flagged "unverified".
- Recruiter edits are never overwritten.
- Hike %, CTC (fixed + variable), statuses and the write-up format are plain code, not the model.

## Run locally

```bash
npm install
vercel env pull .env.local          # DATABASE_URL, BLOB_READ_WRITE_TOKEN, ANTHROPIC_API_KEY, INBOUND_SECRET
node --env-file=.env.local scripts/setup-db.mjs --reset   # schema + dummy data + resume PDFs
npm run dev
```

## Next 2 weeks
1. Exotel recording webhook → server-side Hinglish STT (both speakers).
2. Sync layer: write-up + structured fields + Airtable status in one write.
3. Follow-up agent (FU1 → FU2 → final) with WATI templates.
4. Cost: send only new transcript lines, small model for live fill → target < ₹5/call.
5. Eval set from audited calls; SSO and roles; PII redaction.
