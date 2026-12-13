import { icCompleteness } from "@/domain/ic";
import type { CandidateRepository } from "../repositories/CandidateRepository";
import type { EventLog } from "../repositories/EventLog";
import type { Candidate } from "../repositories/models";
import type { FileStore } from "../storage/FileStore";

export type InboundEmail = {
  from: string;
  subject: string;
  receivedAt: Date;
  attachments: { name: string; contentType: string; data: Buffer }[];
};

export type ResumeResult = { ok: true; candidateId: number; kept: "new" | "existing" } | { ok: false; reason: string };

/**
 * When a candidate emails a resume: match them, keep only the newest PDF, attach it,
 * and move "Resume follow up" → "Completed all info" if the IC is already complete.
 */
export class ResumeAgent {
  constructor(private candidates: CandidateRepository, private events: EventLog, private files: FileStore) {}

  /** Accepts Postmark's inbound JSON, or {from, subject, attachments:[{name, contentType, contentBase64}]}. */
  static parse(body: Record<string, unknown>): InboundEmail {
    const b = body as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    const raw: string = b.FromFull?.Email ?? b.From ?? b.from ?? "";
    return {
      from: (/<([^>]+)>/.exec(raw)?.[1] ?? raw).trim().toLowerCase(),
      subject: b.Subject ?? b.subject ?? "",
      receivedAt: b.Date ? new Date(b.Date) : new Date(),
      attachments: ((b.Attachments ?? b.attachments ?? []) as Record<string, string>[]).map((a) => ({
        name: a.Name ?? a.name ?? "attachment",
        contentType: a.ContentType ?? a.contentType ?? "application/octet-stream",
        data: Buffer.from(a.Content ?? a.contentBase64 ?? "", "base64"),
      })),
    };
  }

  async handle(mail: InboundEmail, candidate?: Candidate): Promise<ResumeResult> {
    const pdf = mail.attachments.find((a) => a.contentType === "application/pdf" || a.name.toLowerCase().endsWith(".pdf"));
    if (!pdf) return { ok: false, reason: "No PDF attached" };

    const c = candidate ?? (await this.candidates.findByEmail(mail.from));
    if (!c) return { ok: false, reason: `No candidate with email ${mail.from}` };

    if (c.resume_received_at && new Date(c.resume_received_at) > mail.receivedAt) {
      await this.events.log(c.id, "resume", `Ignored an older resume from ${mail.from}`);
      return { ok: true, candidateId: c.id, kept: "existing" };
    }

    const path = await this.files.save(`resumes/${c.id}-${mail.receivedAt.getTime()}.pdf`, pdf.data, "application/pdf");
    await this.candidates.attachResume(c.id, path, "email", mail.receivedAt);
    await this.events.log(c.id, "resume", `Resume emailed by ${mail.from} (${pdf.name}), attached`);

    if (c.status === "Resume follow up" && icCompleteness(c.answers) === 100) {
      await this.candidates.setStatus(c.id, "Completed all info");
      await this.events.log(c.id, "status", "Resume follow up → Completed all info (auto)");
    }
    return { ok: true, candidateId: c.id, kept: "new" };
  }
}
