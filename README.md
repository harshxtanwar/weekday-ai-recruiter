# Screenpilot: AI co-pilot for recruiter phone screens

Built for the Weekday founder's office work trial (Part 2: "Build an AI recruiter").

- **Live:** https://weekday-ai-recruiter.vercel.app · app `/app` · admin view: flip the Admin toggle · PRD + design `/doc`
- **Demo:** open *Arjun Rathore* → **▶ Play demo call** → **Wrap up the call**. Open *Rohan Kapoor* → **📧 Simulate candidate's email**.
- Dummy data only. No real candidate data.

## What it does

| Brief asks for | Where |
|---|---|
| Take a JD + resume (PDF or text) | `/app/new`; resumes also arrive by email (resume agent) |
| Personalised questions: 15 IC + role-specific + one gap/oddity | Call brief tab + IC sheet |
| Help run the screen | Live call co-pilot: records, transcribes, shows "Say next"; when the call ends, one AI pass fills the IC sheet for the caller to check |
| Structured summary vs JD | Fit score, green/red flags, next step, suggested status, write-up in the team's exact format |
| Recruiter view | Queue grouped by status, daily targets (40 dials, 80% conversion) |

**Why a co-pilot and not a voice bot:** on real calls candidates asked questions back and key answers came from follow-ups. The slow part was the admin (4 tools, double entry, write-ups), not the talking.

## Read first
**https://weekday-ai-recruiter.vercel.app/doc** is the PRD and system design on one page, in reading order:
problem → where it fits → scope → metrics → HLD → LLD → data model → live call sequence → risks → next.

## Code layout

```
src/
  domain/            pure logic, no I/O, unit tested
    ic.ts            IC template, statuses, hike %, SOP rules, write-up renderer
    evidence.ts      quote check + merge guardrails for AI answers
    talk-track.ts    call-script progress
  server/
    container.ts     composition root: wires every class once
    repositories/    CandidateRepository, JobRepository, EventLog, RecordingRepository (all SQL lives here)
    services/        CandidateService (use cases), ScreeningAI (only Claude caller),
                     ResumeAgent (email → resume), MetricsService (all metric definitions)
    storage/         FileStore (private Vercel Blob)
    http.ts          error → HTTP mapping
  app/
    api/**/route.ts  thin handlers: parse → one service call → JSON
    app/             caller queue, candidate workspace (useScreen hook + parts/), admin view
    doc/             PRD + design
tests/               vitest: domain rules and guardrails
scripts/             schema + seed (4 callers, 17 candidates), resume PDFs, demo call audio
```

**Stack:** Next.js 16 on Vercel (serverless), Neon Postgres, private Vercel Blob, Claude API (`claude-opus-5-5`, structured JSON outputs).

## Run locally

```bash
npm install
vercel env pull .env.local          # DATABASE_URL, BLOB_READ_WRITE_TOKEN, ANTHROPIC_API_KEY, INBOUND_SECRET
node --env-file=.env.local scripts/setup-db.mjs --reset   # schema + dummy data + resume PDFs
npm run dev
npm test                         # 15 unit tests
```

## Next 2 weeks
1. Exotel recording webhook → server-side Hinglish STT (both speakers).
2. Sync layer: write-up + structured fields + Airtable status in one write.
3. Follow-up agent (FU1 → FU2 → final) with WATI templates.
4. Cost: one post-call AI pass instead of live refreshes; Sonnet for every step → ~₹5/candidate (measured ₹5.2); Haiku tested and missed answers on a real call.
5. Eval set from audited calls; SSO and roles; PII redaction.
