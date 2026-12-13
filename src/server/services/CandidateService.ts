import { STATUSES, sopStatus, type Answers, type Status } from "@/domain/ic";
import type { AiUsageRepository } from "../repositories/AiUsageRepository";
import type { CandidateRepository } from "../repositories/CandidateRepository";
import type { EventLog } from "../repositories/EventLog";
import type { JobRepository } from "../repositories/JobRepository";
import type { CandidateWithJob } from "../repositories/models";
import type { RecordingRepository } from "../repositories/RecordingRepository";
import type { FileStore } from "../storage/FileStore";
import type { ScreeningAI } from "./ScreeningAI";

export class NotFoundError extends Error {}

/** Use cases behind the API. Routes stay thin: parse the request, call one method here, return JSON. */
export class CandidateService {
  constructor(
    private candidates: CandidateRepository,
    private jobs: JobRepository,
    private events: EventLog,
    private recordings: RecordingRepository,
    private files: FileStore,
    private ai: ScreeningAI,
    private usage: AiUsageRepository,
  ) {}

  async load(id: number): Promise<CandidateWithJob> {
    const c = await this.candidates.get(id);
    if (!c) throw new NotFoundError(`Candidate ${id} not found`);
    return c;
  }

  async detail(id: number) {
    const c = await this.load(id);
    const [events, recordings, aiCost] = await Promise.all([this.events.forCandidate(id), this.recordings.forCandidate(id), this.usage.byStep(id)]);
    return { ...c, events, recordings, aiCost };
  }

  async create(input: {
    jobId: number | null;
    job?: { company: string; role: string; location: string; jd: string; extra_questions: string[] };
    caller: string;
    name: string;
    email: string | null;
    phone: string | null;
    resumeText: string | null;
    resumePdf: Buffer | null;
    priorIc: string | null;
  }): Promise<number> {
    const jobId = input.jobId ?? (await this.jobs.create(input.job!));
    const id = await this.candidates.create({ ...input, jobId });
    if (input.resumePdf) {
      const path = await this.files.save(`resumes/${id}-${Date.now()}.pdf`, input.resumePdf, "application/pdf");
      await this.candidates.attachResume(id, path, "uploaded", new Date());
    }
    await this.events.log(id, "created", input.resumePdf || input.resumeText ? "Added to queue with resume" : "Added to queue, resume pending");
    return id;
  }

  async prep(id: number) {
    const c = await this.load(id);
    const prep = await this.ai.prep(id, c.job, { text: c.resume_text, path: c.resume_path });
    await this.candidates.setPrep(id, prep);
    await this.events.log(id, "prep", "Call prepped");
    return prep;
  }

  async extract(id: number, transcript: string, answers?: Answers) {
    const c = await this.load(id);
    const next = await this.ai.extract(id, c.job, c.prep, transcript, answers ?? c.answers ?? {});
    await this.candidates.setTranscript(id, transcript);
    // A transcript added without a recorded call (pasted from another recorder) still counts as a call in the day's numbers.
    const evs = await this.events.forCandidate(id);
    if (!evs.some((e) => e.type === "call_started")) {
      await this.events.log(id, "call_started", "Call logged from a pasted transcript");
      await this.events.log(id, "call_ended", "Call ended · transcript pasted");
    }
    await this.candidates.setAnswers(id, next);
    return next;
  }

  async summarize(id: number) {
    const c = await this.load(id);
    const ai = await this.ai.summarize(id, c.job, { text: c.resume_text, path: c.resume_path }, c.prep, c.answers ?? {}, c.transcript ?? "", c.resume_shared, c.prior_ic);
    // The model judges fit; the status follows the SOP in code. Incomplete IC → no status change suggested.
    const s = { ...ai, suggestedStatus: sopStatus(c.answers ?? {}, c.resume_shared, ai.suggestedStatus === "Not interested") };
    await this.candidates.setSummary(id, s);
    await this.events.log(id, "summary", `Summary written · fit ${s.fitScore}`);
    return s;
  }

  async audit(id: number) {
    const c = await this.load(id);
    if (!c.transcript) throw new Error("No transcript to audit");
    const a = await this.ai.audit(id, c.answers ?? {}, c.transcript);
    await this.candidates.setAudit(id, a);
    const bad = a.items.filter((i) => i.verdict === "contradicted").length;
    await this.events.log(id, "audit", `QA check: ${bad} contradiction${bad === 1 ? "" : "s"}`);
    return a;
  }

  /** Status change with an audit trail, plus wrap-up time (hang-up → status set) for metrics. */
  async setStatus(id: number, status: Status) {
    if (!STATUSES.includes(status)) throw new Error("Unknown status");
    const c = await this.load(id);
    if (c.status === status) return;
    await this.candidates.setStatus(id, status);
    await this.events.log(id, "status", `${c.status} → ${status}`);
    const since = await this.events.secondsSinceLastCall(id);
    if (since != null && since < 3600) await this.events.log(id, "wrapup", String(since));
  }

  async callStarted(id: number, demo = false) {
    await this.events.log(id, "call_started", demo ? "Demo call started" : "Call started");
  }

  async callEnded(id: number, seconds: number) {
    const s = Math.round(seconds);
    await this.events.log(id, "call_ended", `Call ended · ${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`);
  }

  async saveRecording(id: number, audio: Buffer, contentType: string, durationSec: number | null, source: string) {
    const ext = /mp4|m4a/.test(contentType) ? "m4a" : "webm";
    const path = await this.files.save(`recordings/${id}-${Date.now()}.${ext}`, audio, contentType);
    const rid = await this.recordings.create({ candidate_id: id, path, content_type: contentType, duration_sec: durationSec, source });
    await this.events.log(id, "recording", "Call recording saved");
    return rid;
  }
}
