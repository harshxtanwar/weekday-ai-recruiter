import type { Answers, Audit, Prep, Status, Summary } from "@/domain/ic";
import { sql } from "../db";
import type { Candidate, CandidateRow, CandidateWithJob, Job } from "./models";

export type NewCandidate = {
  jobId: number;
  caller: string;
  name: string;
  email: string | null;
  phone: string | null;
  resumeText: string | null;
  priorIc: string | null;
};

/** All reads and writes of the `candidates` table. */
export class CandidateRepository {
  async list(caller?: string): Promise<CandidateRow[]> {
    const rows = caller
      ? await sql()`select c.*, j.company, j.role from candidates c join jobs j on j.id = c.job_id where c.caller = ${caller} order by c.updated_at desc`
      : await sql()`select c.*, j.company, j.role from candidates c join jobs j on j.id = c.job_id order by c.updated_at desc`;
    return rows as CandidateRow[];
  }

  async get(id: number): Promise<CandidateWithJob | null> {
    const [c] = (await sql()`select * from candidates where id = ${id}`) as Candidate[];
    if (!c) return null;
    const [job] = (await sql()`select * from jobs where id = ${c.job_id}`) as Job[];
    return { ...c, job };
  }

  async findByEmail(email: string): Promise<Candidate | null> {
    const [c] = (await sql()`select * from candidates where lower(email) = ${email.toLowerCase()} order by updated_at desc limit 1`) as Candidate[];
    return c ?? null;
  }

  async create(input: NewCandidate): Promise<number> {
    const hasResume = !!input.resumeText;
    const [row] = (await sql()`insert into candidates
        (job_id, caller, name, email, phone, resume_text, resume_shared, resume_source, resume_received_at, prior_ic, status)
      values (${input.jobId}, ${input.caller}, ${input.name}, ${input.email}, ${input.phone}, ${input.resumeText}, ${hasResume},
              ${hasResume ? "pasted" : null}, ${hasResume ? new Date().toISOString() : null}, ${input.priorIc}, 'To be called')
      returning id`) as { id: number }[];
    return row.id;
  }

  async attachResume(id: number, path: string, source: string, receivedAt: Date) {
    await sql()`update candidates set resume_path = ${path}, resume_text = null, resume_source = ${source},
      resume_received_at = ${receivedAt.toISOString()}, resume_shared = true, prep = null, updated_at = now() where id = ${id}`;
  }

  async setStatus(id: number, status: Status) {
    await sql()`update candidates set status = ${status}, updated_at = now() where id = ${id}`;
  }
  async setAnswers(id: number, answers: Answers) {
    await sql()`update candidates set answers = ${JSON.stringify(answers)}, updated_at = now() where id = ${id}`;
  }
  async setTranscript(id: number, transcript: string) {
    await sql()`update candidates set transcript = ${transcript}, updated_at = now() where id = ${id}`;
  }
  async setPrep(id: number, prep: Prep) {
    await sql()`update candidates set prep = ${JSON.stringify(prep)}, updated_at = now() where id = ${id}`;
  }
  async setSummary(id: number, summary: Summary) {
    await sql()`update candidates set summary = ${JSON.stringify(summary)}, updated_at = now() where id = ${id}`;
  }
  async setAudit(id: number, audit: Audit) {
    await sql()`update candidates set audit = ${JSON.stringify(audit)}, updated_at = now() where id = ${id}`;
  }
  async setNotes(id: number, notes: string) {
    await sql()`update candidates set caller_notes = ${notes}, updated_at = now() where id = ${id}`;
  }
}
