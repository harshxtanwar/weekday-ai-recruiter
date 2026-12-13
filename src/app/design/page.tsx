import Architecture from "@/components/Architecture";
import { HLD, LiveCallSequence, StoryFlow } from "@/components/DesignDiagrams";

export const metadata = { title: "System design · Screenpilot" };

const DELIVERABLES: [string, string, string][] = [
  ["Take a JD and a resume (PDF or text)", "/app/new · resumes also arrive by email", "✓"],
  ["Personalised questions: 15 IC + role-specific + one gap/oddity", "Call brief tab + IC sheet", "✓"],
  ["Help run the screen (and why)", "Live call co-pilot: record, transcribe, auto-fill, “Ask next”", "✓"],
  ["Structured summary vs JD: IC answers, fit, flags, next step", "Wrap-up panel + write-up in team format", "✓"],
  ["Recruiter view: queue and status", "/app with daily targets", "✓"],
  ["Deployed prototype + GitHub repo", "weekday-ai-recruiter.vercel.app · repo README", "✓"],
  ["1-page PRD", "/prd", "✓"],
  ["Next 2 weeks + risks (made-up answers, bias, cost)", "/prd · scaling section below", "✓"],
];

const CODE: [string, string][] = [
  ["src/app/app/page.tsx", "Queue: candidates grouped by status, daily targets"],
  ["src/app/app/c/[id]/Workspace.tsx", "Candidate screen: brief/resume/JD, live call, IC sheet, summary, write-up, recordings, activity"],
  ["src/app/app/new/", "Add a candidate: pick or paste a JD, upload resume"],
  ["src/app/api/**/route.ts", "11 HTTP endpoints, each a serverless function (table below)"],
  ["src/lib/ai.ts", "The only file that talks to Claude: prep, extract, summarize. Zod schemas force JSON; quote check runs here"],
  ["src/lib/ic.ts", "The IC template, statuses, hike % and the write-up renderer. Pure code, no AI"],
  ["src/lib/inbound.ts", "Resume agent: parse email, match candidate, keep newest PDF, move status"],
  ["src/lib/db.ts · files.ts", "Postgres queries and metrics · private Blob read/write, audio range streaming"],
  ["scripts/", "Schema + seed, dummy resume PDFs, demo call audio (text-to-speech)"],
];

const API: [string, string, string][] = [
  ["POST", "/api/candidates", "Create candidate (and job if a new JD), store resume PDF"],
  ["GET · PATCH", "/api/candidates/:id", "Full record with events + recordings · update status, answers, transcript"],
  ["POST", "/api/candidates/:id/prep", "AI: JD × resume → opener, probes, role questions"],
  ["POST", "/api/candidates/:id/extract", "AI: transcript → IC answers with quotes (called every 20s live)"],
  ["POST", "/api/candidates/:id/summary", "AI: fit score, flags, next step, suggested status"],
  ["POST", "/api/candidates/:id/call", "Log call started / ended (duration)"],
  ["POST", "/api/candidates/:id/recordings", "Upload call audio to private Blob"],
  ["GET", "/api/candidates/:id/resume", "Stream the resume PDF"],
  ["GET", "/api/recordings/:rid", "Stream audio with HTTP range (seekable)"],
  ["POST", "/api/inbound/email?secret=", "Email webhook → resume agent"],
  ["POST", "/api/candidates/:id/simulate-email", "Demo: replays a candidate's email through the same agent"],
];

const TABLES: { name: string; why: string; cols: [string, string][] }[] = [
  {
    name: "jobs",
    why: "One row per client role",
    cols: [["id", "serial PK"], ["company, role, location", "text"], ["jd", "text"], ["extra_questions", "jsonb: AM's questions"], ["created_at", "timestamptz"]],
  },
  {
    name: "candidates",
    why: "One row per candidate × role (like an Airtable record)",
    cols: [
      ["id", "serial PK"],
      ["job_id", "FK → jobs"],
      ["name, email, phone", "text (email matches inbound resumes)"],
      ["resume_path, resume_text", "Blob path or pasted text"],
      ["resume_source, resume_received_at, resume_shared", "where/when it came · on file?"],
      ["status", "text: one of 9 SOP statuses"],
      ["prep", "jsonb: AI brief"],
      ["transcript", "text"],
      ["answers", "jsonb: IC field → {value, quote, source, unverified}"],
      ["summary", "jsonb: fit, flags, next step"],
      ["prior_ic, caller_notes", "text"],
      ["created_at, updated_at", "timestamptz"],
    ],
  },
  {
    name: "recordings",
    why: "Many per candidate",
    cols: [["id", "serial PK"], ["candidate_id", "FK → candidates"], ["path", "private Blob path"], ["content_type, duration_sec, source", "mic / demo"], ["created_at", "timestamptz"]],
  },
  {
    name: "events",
    why: "Append-only audit log; powers the timeline and metrics",
    cols: [["id", "serial PK"], ["candidate_id", "FK → candidates"], ["type", "call_started, call_ended, status, resume, prep, summary, recording, wrapup"], ["detail", "text"], ["created_at", "timestamptz"]],
  },
];

const AI_CALLS: [string, string, string, string][] = [
  ["Prep", "JD, AM questions, resume (PDF read natively)", "snapshot, 1-2 probes with open questions, role questions, opener", "medium"],
  ["Extract", "JD, IC field list, extra questions, transcript, current answers", "each field: value + verbatim quote", "low (fast, runs live)"],
  ["Summary", "resume, JD, answers, transcript, previous IC, computed hike %", "fit 0-100, flags, next step, status, still missing", "medium"],
];

const SCALE: [string, string, string][] = [
  ["Compute", "One Next.js app; every API route is a stateless serverless function, scaled by Vercel", "Same. Split heavy work (STT, AI) into queue workers when volume needs it"],
  ["Speech-to-text", "In the browser (Chrome Web Speech), English-India", "Exotel recording webhook → server-side STT that handles Hinglish, both speakers"],
  ["AI cost", "Full transcript re-sent every 20s (~$0.50/call est.)", "Send only new lines, small fast model for live fill, big model for prep/summary, prompt caching → target < ₹5/call"],
  ["Reliability", "Request/response; a failed call shows an error", "Queue + retries + idempotency keys; AI jobs survive restarts"],
  ["Data", "4 tables, JSON columns for AI output", "Same core; add users, teams, clients; index on status, job_id, email"],
  ["Security", "No login (demo); private Blob; webhook secret", "SSO for Weekday staff, roles (caller / AM), PII redaction before AI, retention policy"],
  ["Integrations", "Copy-paste write-up", "Sync layer writes dashboard + Airtable + WATI in one go"],
];

function Section({ id, n, title, children }: { id: string; n: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-16 scroll-mt-20">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-sm text-gold">{n}</span>
        <h2 className="font-semibold tracking-[-0.03em] text-3xl">{title}</h2>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default function DesignPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="label">Engineering</p>
      <h1 className="mt-2 font-semibold tracking-[-0.03em] text-5xl">How Screenpilot works</h1>
      <nav className="mt-6 flex flex-wrap gap-2 text-sm">
        {[["deliverables", "Deliverables"], ["flow", "End-to-end flow"], ["hld", "High-level design"], ["lld", "Low-level design"], ["data", "Database"], ["sequence", "Live call sequence"], ["scale", "Scale & production"]].map(([id, t]) => (
          <a key={id} href={`#${id}`} className="btn-ghost py-1.5">{t}</a>
        ))}
      </nav>

      <Section id="deliverables" n="00" title="Brief → what was built">
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <tbody>
              {DELIVERABLES.map(([a, b, c]) => (
                <tr key={a} className="border-b border-line last:border-0">
                  <td className="px-4 py-2.5">{a}</td>
                  <td className="px-4 py-2.5 text-muted">{b}</td>
                  <td className="px-4 py-2.5 text-emerald-700">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="flow" n="01" title="End-to-end flow">
        <p className="mb-4 max-w-3xl text-muted">
          A role&apos;s life at Weekday. Steps 1-4 exist today. Screenpilot owns 5-9: the part a caller does by hand.
        </p>
        <div className="card overflow-x-auto p-4"><div className="min-w-[860px]"><StoryFlow /></div></div>
      </Section>

      <Section id="hld" n="02" title="High-level design">
        <div className="card overflow-x-auto p-4"><div className="min-w-[860px]"><HLD /></div></div>
        <div className="mt-4 grid gap-3 text-sm md:grid-cols-3">
          <Note t="Why one app, not microservices">At this volume a modular monolith is faster to build and debug. Boundaries are in lib/ (ai, inbound, db, files), so any of them can become its own worker later without rewriting.</Note>
          <Note t="Why it scales anyway">Every API route is stateless. Vercel runs as many instances as traffic needs; Postgres and Blob are managed and serverless. The real limit is the LLM: latency, rate limits, cost.</Note>
          <Note t="Where AI is allowed">Only in lib/ai.ts, three calls. Maths, statuses and the write-up format are plain code, so they are exact and testable.</Note>
        </div>
      </Section>

      <Section id="lld" n="03" title="Low-level design">
        <h3 className="font-semibold">Code map</h3>
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <tbody>
              {CODE.map(([f, d]) => (
                <tr key={f} className="border-b border-line last:border-0">
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs">{f}</td>
                  <td className="px-4 py-2.5 text-muted">{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="mt-8 font-semibold">API</h3>
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <tbody>
              {API.map(([m, p, d]) => (
                <tr key={p + m} className="border-b border-line last:border-0">
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs text-gold">{m}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs">{p}</td>
                  <td className="px-4 py-2.5 text-muted">{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="mt-8 font-semibold">The three AI calls</h3>
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-line text-left text-xs text-muted">
              <tr><th className="px-4 py-2 font-medium">Call</th><th className="px-4 py-2 font-medium">Input</th><th className="px-4 py-2 font-medium">Output (JSON schema)</th><th className="px-4 py-2 font-medium">Effort</th></tr>
            </thead>
            <tbody>
              {AI_CALLS.map(([a, b, c, d]) => (
                <tr key={a} className="border-b border-line last:border-0">
                  <td className="px-4 py-2.5 font-medium">{a}</td>
                  <td className="px-4 py-2.5 text-muted">{b}</td>
                  <td className="px-4 py-2.5 text-muted">{c}</td>
                  <td className="px-4 py-2.5 text-muted">{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-muted">
          Guardrails in code: a value without a quote is dropped; a quote not found in the transcript is marked unverified; anything the
          recruiter typed is never overwritten; hike % = (expected − (fixed + variable)) / (fixed + variable).
        </p>

        <h3 className="mt-8 font-semibold">Status machine (the team&apos;s SOP)</h3>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          {["To be called", "→ no pickup ×3", "First follow up", "→", "Second", "→", "Final", "→", "Unresponsive"].map((s, i) => (
            <span key={i} className={s.startsWith("→") ? "text-muted" : "chip bg-white ring-line"}>{s}</span>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          {["To be called", "→ picked up, info collected", "resume on file?", "→ yes", "Completed all info", "· → no", "Resume follow up", "→ resume emailed (auto)", "Completed all info"].map((s, i) => (
            <span key={i} className={s.startsWith("→") || s.startsWith("·") ? "text-muted" : "chip bg-white ring-line"}>{s}</span>
          ))}
        </div>
      </Section>

      <Section id="data" n="04" title="Database: 4 tables">
        <div className="grid gap-3 md:grid-cols-2">
          {TABLES.map((t) => (
            <div key={t.name} className="card overflow-hidden">
              <div className="flex items-baseline justify-between border-b border-line bg-paper px-4 py-2.5">
                <span className="font-mono font-semibold">{t.name}</span>
                <span className="text-xs text-muted">{t.why}</span>
              </div>
              <table className="w-full text-xs">
                <tbody>
                  {t.cols.map(([c, d]) => (
                    <tr key={c} className="border-b border-line last:border-0">
                      <td className="px-4 py-1.5 font-mono">{c}</td>
                      <td className="px-4 py-1.5 text-muted">{d}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">jobs 1 → many candidates 1 → many recordings, events. Files live in private Blob; Postgres stores only their paths.</p>
      </Section>

      <Section id="sequence" n="05" title="Live call, step by step">
        <div className="card overflow-x-auto p-4"><div className="min-w-[860px]"><LiveCallSequence /></div></div>
      </Section>

      <Section id="scale" n="06" title="Scale & production">
        <p className="mb-4 max-w-3xl text-muted">
          Load is small: 10 callers × 50 calls a day is ~500 calls; at peak ~10 live calls send one request every 20s. Infra is not the
          bottleneck. Cost per call, Hinglish transcription and integrations are.
        </p>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-line text-left text-xs text-muted">
              <tr><th className="px-4 py-2 font-medium"></th><th className="px-4 py-2 font-medium">v1 (today)</th><th className="px-4 py-2 font-medium">Production</th></tr>
            </thead>
            <tbody>
              {SCALE.map(([a, b, c]) => (
                <tr key={a} className="border-b border-line last:border-0 align-top">
                  <td className="px-4 py-2.5 font-medium">{a}</td>
                  <td className="px-4 py-2.5 text-muted">{b}</td>
                  <td className="px-4 py-2.5">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 className="mt-8 font-semibold">Production target: event-driven agents</h3>
        <div className="card mt-3 overflow-x-auto p-4"><div className="min-w-[860px]"><Architecture /></div></div>
      </Section>
    </div>
  );
}

function Note({ t, children }: { t: string; children: React.ReactNode }) {
  return (
    <div className="card p-4">
      <div className="font-semibold">{t}</div>
      <p className="mt-1 text-muted">{children}</p>
    </div>
  );
}
