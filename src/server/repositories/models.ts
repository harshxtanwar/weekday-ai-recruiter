import type { Answers, Audit, Prep, Status, Summary } from "@/domain/ic";

/** Row shapes, one per table. Repositories return these; nothing else talks SQL. */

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
  caller: string;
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
  audit: Audit | null;
  created_at: string;
  updated_at: string;
};

export type CandidateWithJob = Candidate & { job: Job };
export type CandidateRow = Candidate & { company: string; role: string };

export type Recording = {
  id: number;
  candidate_id: number;
  path: string;
  content_type: string;
  duration_sec: number | null;
  source: string;
  created_at: string;
};

export type EventType = "created" | "call_started" | "call_ended" | "status" | "resume" | "prep" | "summary" | "recording" | "wrapup" | "audit";

export type EventRow = {
  id: number;
  candidate_id: number;
  type: EventType;
  detail: string | null;
  created_at: string;
};
