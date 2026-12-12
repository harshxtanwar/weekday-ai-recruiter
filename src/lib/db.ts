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
  phone: string | null;
  resume_text: string | null;
  resume_pdf_b64: string | null;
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

export type CandidateRow = Omit<Candidate, "resume_pdf_b64"> & {
  has_pdf: boolean;
  company: string;
  role: string;
};

export async function listCandidates(): Promise<CandidateRow[]> {
  const rows = await sql()`
    select c.id, c.job_id, c.name, c.phone, c.resume_text, c.resume_shared, c.status,
           c.caller_notes, c.prior_ic, c.prep, c.transcript, c.answers, c.summary, c.created_at, c.updated_at,
           (c.resume_pdf_b64 is not null) as has_pdf, j.company, j.role
    from candidates c join jobs j on j.id = c.job_id
    order by c.updated_at desc`;
  return rows as CandidateRow[];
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
