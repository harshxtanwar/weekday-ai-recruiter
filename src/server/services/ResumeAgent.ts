import { icCompleteness } from "@/domain/ic";
import type { CandidateRepository } from "../repositories/CandidateRepository";
import type { EventLog } from "../repositories/EventLog";
import type { Candidate } from "../repositories/models";
import type { FileStore } from "../storage/FileStore";

export type InboundEmail = {
  from: string;
  subject: string;
  text?: string;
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
      text: b.TextBody ?? b.text ?? "",
      receivedAt: b.Date ? new Date(b.Date) : new Date(),
      attachments: ((b.Attachments ?? b.attachments ?? []) as Record<string, string>[]).map((a) => ({
        name: a.Name ?? a.name ?? "attachment",
        contentType: a.ContentType ?? a.contentType ?? "application/octet-stream",
        data: Buffer.from(a.Content ?? a.contentBase64 ?? "", "base64"),
      })),
    };
  }

  async handle(mail: InboundEmail, candidate?: Candidate): Promise<ResumeResult> {
    const c = candidate ?? (await this.candidates.findByEmail(mail.from));
    if (!c) return { ok: false, reason: `No candidate with email ${mail.from}` };

    const pdf = mail.attachments.find((a) => a.contentType === "application/pdf" || a.name.toLowerCase().endsWith(".pdf"));
    if (!pdf) {
      // Guardrail: a resume shared as a link (Drive, Dropbox…) is logged for the caller, never auto-trusted.
      const link = /(https?:\/\/\S*(drive\.google|docs\.google|dropbox|onedrive|\.pdf)\S*)/i.exec(mail.text ?? "")?.[1];
      if (link) {
        await this.events.log(c.id, "resume", `Resume link received from ${mail.from}: ${link} (download and attach)`);
        return { ok: false, reason: "Resume shared as a link; logged for the caller" };
      }
      return { ok: false, reason: "No PDF or resume link in the email" };
    }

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

  /**
   * Scheduled sweep: for every candidate still waiting on a resume, look for a reply in the inbox and attach it.
   * Catches replies the webhook missed. In this demo the inbox is the Blob folder `inbox/`.
   */
  async sweep(): Promise<{ checked: number; attached: string[] }> {
    const waiting = (await this.candidates.list()).filter((c) => c.status === "Resume follow up" && !c.resume_path);
    const attached: string[] = [];
    for (const c of waiting) {
      const file = await this.files.read(ResumeAgent.inboxPath(c.name));
      if (!file) continue;
      const r = await this.handle({ from: c.email ?? "", subject: "Resume", receivedAt: new Date(),
        attachments: [{ name: `${c.name.replace(/ /g, "_")}_Resume.pdf`, contentType: "application/pdf", data: file.data }] }, c);
      if (r.ok) attached.push(c.name);
    }
    return { checked: waiting.length, attached };
  }

  static inboxPath(name: string) {
    return `inbox/${name.toLowerCase().replace(/[^a-z]+/g, "-")}.pdf`;
  }
}
