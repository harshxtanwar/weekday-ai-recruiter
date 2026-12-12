// Creates the schema, renders dummy resume PDFs to Blob, loads dummy data.
// Usage: node --env-file=.env.local scripts/setup-db.mjs [--reset]
import { neon } from "@neondatabase/serverless";
import { put } from "@vercel/blob";
import { renderResume } from "./make-resumes.mjs";
import { CANDIDATES, JOB, RESUMES } from "./seed-data.mjs";

const sql = neon(process.env.DATABASE_URL);
const reset = process.argv.includes("--reset");

if (reset) {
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
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
)`;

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
    const [row] = await sql`insert into candidates
      (job_id, name, email, phone, resume_text, resume_path, resume_source, resume_received_at, resume_shared, status, caller_notes, prior_ic, answers, summary)
      values (${job.id}, ${c.name}, ${c.email}, ${c.phone}, ${c.resume ? RESUMES[c.slug] : null}, ${path},
              ${c.resume ? "campaign reply" : null}, ${c.resume ? new Date(Date.now() - 864e5).toISOString() : null}, ${!!c.resume},
              ${c.status}, ${c.caller_notes ?? null}, ${c.prior_ic ?? null},
              ${c.answers ? JSON.stringify(c.answers) : null}, ${c.summary ? JSON.stringify(c.summary) : null})
      returning id`;
    for (const [type, detail] of c.events ?? []) {
      await sql`insert into events (candidate_id, type, detail) values (${row.id}, ${type}, ${detail})`;
    }
    if (c.resume) await sql`insert into events (candidate_id, type, detail, created_at) values (${row.id}, 'resume', 'Resume received from campaign reply', now() - interval '1 day')`;
  }
  console.log(`Seeded 1 job and ${CANDIDATES.length} candidates with PDF resumes.`);
} else {
  console.log("Tables already have data; nothing seeded. Use --reset to start over.");
}
