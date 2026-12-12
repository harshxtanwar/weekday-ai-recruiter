import { neon } from "@neondatabase/serverless";
import type { Answers, Prep, Status, Summary } from "./ic";

let _sql: ReturnType<typeof neon> | null = null;
export function sql() {
  if (!_sql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    _sql = neon(url);
  }
  return _sql;
}

export type Job = {
  id: number;
  company: string;
  role: string;
  location: string;
  jd: string;
  extra_questions: string[];
  created_at: string;
};

export type Candidate = {
  id: number;
  job_id: number;
  name: string;
  email: string | null;
  phone: string | null;
  resume_text: string | null;
  resume_path: string | null;
  resume_source: string | null;
  resume_received_at: string | null;
  resume_shared: boolean | null;
  status: Status;
  caller_notes: string | null;
  prior_ic: string | null;
  prep: Prep | null;
  transcript: string | null;
  answers: Answers | null;
  summary: Summary | null;
  created_at: string;
  updated_at: string;
};

export type CandidateRow = Candidate & { company: string; role: string };

export type Recording = { id: number; candidate_id: number; content_type: string; duration_sec: number | null; source: string; created_at: string };
export type Event = { id: number; candidate_id: number | null; type: string; detail: string | null; created_at: string };

export async function listCandidates(): Promise<CandidateRow[]> {
  return (await sql()`
    select c.*, j.company, j.role
    from candidates c join jobs j on j.id = c.job_id
    order by c.updated_at desc`) as CandidateRow[];
}

export async function getCandidate(id: number): Promise<(Candidate & { job: Job }) | null> {
  const rows = (await sql()`select * from candidates where id = ${id}`) as Candidate[];
  if (!rows[0]) return null;
  const jobs = (await sql()`select * from jobs where id = ${rows[0].job_id}`) as Job[];
  return { ...rows[0], job: jobs[0] };
}

export async function listJobs(): Promise<Job[]> {
  return (await sql()`select * from jobs order by created_at desc`) as Job[];
}

export async function logEvent(candidateId: number, type: string, detail: string) {
  await sql()`insert into events (candidate_id, type, detail) values (${candidateId}, ${type}, ${detail})`;
}

export async function listEvents(candidateId: number): Promise<Event[]> {
  return (await sql()`select * from events where candidate_id = ${candidateId} order by created_at desc, id desc limit 50`) as Event[];
}

export async function listRecordings(candidateId: number): Promise<Recording[]> {
  return (await sql()`select id, candidate_id, content_type, duration_sec, source, created_at from recordings
    where candidate_id = ${candidateId} order by created_at desc`) as Recording[];
}

/** Today's numbers for the queue header (IST day). */
export async function todayMetrics() {
  const [m] = (await sql()`
    with today as (select * from events where created_at >= date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata')
    select
      (select count(*)::int from today where type = 'call_started') as dials,
      (select count(*)::int from today where type = 'call_ended') as connected,
      (select count(*)::int from today where type = 'status' and detail like '%→ Completed all info') as completed,
      (select count(*)::int from today where type = 'status' and detail like '%→ Resume follow up') as resume_fu,
      (select count(*)::int from today where type = 'resume') as resumes_in,
      (select coalesce(round(avg(detail::numeric)), 0)::int from today where type = 'wrapup') as avg_wrapup_sec
  `) as { dials: number; connected: number; completed: number; resume_fu: number; resumes_in: number; avg_wrapup_sec: number }[];
  return m;
}
