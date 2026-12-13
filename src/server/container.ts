import "server-only";
import { AiUsageRepository } from "./repositories/AiUsageRepository";
import { CandidateRepository } from "./repositories/CandidateRepository";
import { EventLog } from "./repositories/EventLog";
import { JobRepository } from "./repositories/JobRepository";
import { RecordingRepository } from "./repositories/RecordingRepository";
import { CandidateService } from "./services/CandidateService";
import { MetricsService } from "./services/MetricsService";
import { ResumeAgent } from "./services/ResumeAgent";
import { ScreeningAI } from "./services/ScreeningAI";
import { FileStore } from "./storage/FileStore";

/** Composition root: every dependency is wired once, here. Swap an implementation in one line. */
const files = new FileStore();
const candidates = new CandidateRepository();
const jobs = new JobRepository();
const events = new EventLog();
const recordings = new RecordingRepository();
const usage = new AiUsageRepository();
const ai = new ScreeningAI(files, usage);

export const repo = { candidates, jobs, events, recordings, files, usage };
export const candidateService = new CandidateService(candidates, jobs, events, recordings, files, ai, usage);
export const resumeAgent = new ResumeAgent(candidates, events, files);
export const metrics = new MetricsService();

/** Demo has no login: the signed-in caller is fixed. */
export const CURRENT_CALLER = "Harshwardhan";
