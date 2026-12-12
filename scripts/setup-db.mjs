// Creates the schema and loads dummy data.
// Usage: node --env-file=.env.local scripts/setup-db.mjs [--reset]
import { neon } from "@neondatabase/serverless";
import { CANDIDATES, JOB } from "./seed-data.mjs";

const sql = neon(process.env.DATABASE_URL);
const reset = process.argv.includes("--reset");

if (reset) {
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
  phone text,
  resume_text text,
  resume_pdf_b64 text,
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

const [{ n }] = await sql`select count(*)::int as n from jobs`;
if (n === 0) {
  const [job] = await sql`insert into jobs (company, role, location, jd, extra_questions)
    values (${JOB.company}, ${JOB.role}, ${JOB.location}, ${JOB.jd}, ${JSON.stringify(JOB.extra_questions)})
    returning id`;
  for (const c of CANDIDATES) {
    await sql`insert into candidates (job_id, name, phone, resume_text, resume_shared, status, caller_notes, prior_ic, answers, summary)
      values (${job.id}, ${c.name}, ${c.phone}, ${c.resume_text ?? null}, ${c.resume_shared ?? null}, ${c.status},
              ${c.caller_notes ?? null}, ${c.prior_ic ?? null},
              ${c.answers ? JSON.stringify(c.answers) : null}, ${c.summary ? JSON.stringify(c.summary) : null})`;
  }
  console.log(`Seeded 1 job and ${CANDIDATES.length} candidates.`);
} else {
  console.log("Tables exist and already have data; nothing seeded. Use --reset to start over.");
}
