// Creates the schema, renders dummy resume PDFs to Blob, loads dummy data.
// Usage: node --env-file=.env.local scripts/setup-db.mjs [--reset]
import { neon } from "@neondatabase/serverless";
import { put } from "@vercel/blob";
import { renderResume } from "./make-resumes.mjs";
import { CANDIDATES, JOB, RESUMES } from "./seed-data.mjs";
import { TEAM } from "./seed-team.mjs";

const sql = neon(process.env.DATABASE_URL);
const reset = process.argv.includes("--reset");

if (reset) {
  await sql`drop table if exists ai_calls`;
  await sql`drop table if exists events`;
  await sql`drop table if exists recordings`;
  await sql`drop table if exists candidates`;
  await sql`drop table if exists jobs`;
}

await sql`create table if not exists jobs (
  id serial primary key,
  company text not null,
  role text not null,
  location text not null default '',
  jd text not null,
  extra_questions jsonb not null default '[]',
  created_at timestamptz not null default now()
)`;

await sql`create table if not exists candidates (
  id serial primary key,
  job_id int not null references jobs(id) on delete cascade,
  caller text not null default 'Harshwardhan',
  name text not null,
  email text,
  phone text,
  resume_text text,
  resume_path text,
  resume_source text,
  resume_received_at timestamptz,
  resume_shared boolean,
  status text not null default 'To be called',
  caller_notes text,
  prior_ic text,
  prep jsonb,
  transcript text,
  answers jsonb,
  summary jsonb,
  audit jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
)`;
await sql`create index if not exists candidates_caller_status on candidates (caller, status)`;
await sql`create index if not exists candidates_email on candidates (lower(email))`;

await sql`create table if not exists recordings (
  id serial primary key,
  candidate_id int not null references candidates(id) on delete cascade,
  path text not null,
  content_type text not null,
  duration_sec int,
  source text not null default 'mic',
  created_at timestamptz not null default now()
)`;

await sql`create table if not exists events (
  id serial primary key,
  candidate_id int references candidates(id) on delete cascade,
  type text not null,
  detail text,
  created_at timestamptz not null default now()
)`;
await sql`create index if not exists events_candidate_time on events (candidate_id, created_at)`;

await sql`create table if not exists ai_calls (
  id serial primary key,
  candidate_id int references candidates(id) on delete cascade,
  step text not null,
  model text not null,
  input_tokens int not null,
  output_tokens int not null,
  cache_read_tokens int not null default 0,
  cache_write_tokens int not null default 0,
  cost_usd numeric(10,5) not null,
  duration_ms int not null,
  created_at timestamptz not null default now()
)`;
await sql`create index if not exists ai_calls_candidate on ai_calls (candidate_id)`;

/** Seeded answers without a transcript get a minimal one, so evidence quotes are real. */
const ASK = { currentCompany: "Which company are you with?", noticePeriod: "Notice period?", npNegotiable: "Negotiable?", npNegotiableTo: "To how much?",
  whySwitch: "Why switch?", whyThisOpportunity: "What did you like about this role?", ctcFixed: "CTC fixed?", ctcVariable: "Variable?", ctcEsops: "ESOPs?",
  expectedCtc: "Expectation?", hikeReason: "Reason for the hike?", offers: "Offers in hand?", seenCompanyPage: "Seen the website?", currentLocation: "Location?",
  locationNote: "Okay with the work mode?", jobSearchStatus: "Actively looking?" };
function withTranscript(answers) {
  const lines = [];
  const out = { ...answers, extra: { ...(answers.extra ?? {}) } };
  for (const [k, a] of Object.entries(answers)) {
    if (k === "extra" || a.source === "recruiter" || !ASK[k]) continue;
    lines.push(`Recruiter: ${ASK[k]}`, `Candidate: ${a.value}.`);
    out[k] = { ...a, evidence: a.value };
  }
  for (const [q, a] of Object.entries(answers.extra ?? {})) {
    lines.push(`Recruiter: ${q}`, `Candidate: ${a.value}.`);
    out.extra[q] = { ...a, evidence: a.value };
  }
  return { transcript: lines.join("\n") + "\n", answers: out };
}

/** Seeded events are spread over the last few hours, in order, so the timeline looks like a real morning. */
let clock = Date.now() - 4 * 3600e3;
async function events(id, list) {
  for (const [type, detail] of list) {
    clock += (type === "call_ended" ? 5 : type === "wrapup" ? 0 : 2) * 60e3 + Math.floor(Math.random() * 60e3);
    await sql`insert into events (candidate_id, type, detail, created_at) values (${id}, ${type}, ${detail}, ${new Date(Math.min(clock, Date.now() - 60e3)).toISOString()})`;
  }
}

async function upload(pathname, text) {
  const pdf = await renderResume(text);
  await put(pathname, pdf, { access: "private", contentType: "application/pdf", allowOverwrite: true, addRandomSuffix: false });
  return pathname;
}

const [{ n }] = await sql`select count(*)::int as n from jobs`;
if (n === 0) {
  const [job] = await sql`insert into jobs (company, role, location, jd, extra_questions)
    values (${JOB.company}, ${JOB.role}, ${JOB.location}, ${JOB.jd}, ${JSON.stringify(JOB.extra_questions)})
    returning id`;
  for (const c of CANDIDATES) {
    let path = null;
    if (c.resume) path = await upload(`resumes/${c.slug}.pdf`, RESUMES[c.slug]);
    else await upload(`inbox/${c.slug}.pdf`, RESUMES[c.slug]); // the resume this candidate will "email" in the demo
    const t = c.answers ? withTranscript(c.answers) : null;
    const [row] = await sql`insert into candidates
      (job_id, caller, name, email, phone, resume_text, resume_path, resume_source, resume_received_at, resume_shared, status, caller_notes, prior_ic, transcript, answers, summary)
      values (${job.id}, ${c.caller}, ${c.name}, ${c.email}, ${c.phone}, ${c.resume ? RESUMES[c.slug] : null}, ${path},
              ${c.resume ? "campaign reply" : null}, ${c.resume ? new Date(Date.now() - 864e5).toISOString() : null}, ${!!c.resume},
              ${c.status}, ${c.caller_notes ?? null}, ${c.prior_ic ?? null}, ${t?.transcript ?? null},
              ${t ? JSON.stringify(t.answers) : null}, ${c.summary ? JSON.stringify(c.summary) : null})
      returning id`;
    await events(row.id, c.events ?? []);
    if (c.resume) await sql`insert into events (candidate_id, type, detail, created_at) values (${row.id}, 'resume', 'Resume received from campaign reply', now() - interval '1 day')`;
  }
  for (const m of TEAM) {
    const answers = m.answers ? { ...m.answers } : null;
    if (answers && m.extraAnswers) {
      const quote = answers.ctcFixed?.evidence ?? null;
      for (const [k, v] of Object.entries(m.extraAnswers)) answers[k] = { value: v, evidence: quote, source: "call" };
    }
    const email = m.name.toLowerCase().replace(/ /g, ".") + "@example.com";
    const [row] = await sql`insert into candidates
      (job_id, caller, name, email, phone, resume_text, resume_source, resume_received_at, resume_shared, status, caller_notes, transcript, answers)
      values (${job.id}, ${m.caller}, ${m.name}, ${email}, ${"+91 90000 1" + String(Math.floor(Math.random() * 9000) + 1000)},
              ${m.resume}, ${m.resume ? "campaign reply" : null}, ${m.resume ? new Date(Date.now() - 864e5).toISOString() : null}, ${!!m.resume},
              ${m.status}, ${m.notes ?? null}, ${m.transcript ?? null}, ${answers ? JSON.stringify(answers) : null})
      returning id`;
    const ev = [];
    for (let i = 0; i < m.dials; i++) ev.push(["call_started", "Call started"]);
    if (m.transcript || m.connected) ev.push(["call_ended", `Call ended · ${3 + (row.id % 4)}m 10s`]);
    if (m.status !== "To be called") ev.push(["status", `To be called → ${m.status}`]);
    if (m.transcript) ev.push(["wrapup", String(m.caller === "Rakesh" ? 25 + (row.id % 20) : 70 + (row.id % 60))]);
    await events(row.id, ev);
  }
  console.log(`Seeded 1 job, ${CANDIDATES.length + TEAM.length} candidates across 4 callers.`);
} else {
  console.log("Tables already have data; nothing seeded. Use --reset to start over.");
}
