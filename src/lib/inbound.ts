import { logEvent, sql, type Candidate } from "./db";
import { saveFile } from "./files";
import { IC_QUESTIONS } from "./ic";

export type InboundAttachment = { name: string; contentType: string; data: Buffer };
export type InboundEmail = { from: string; subject: string; text: string; attachments: InboundAttachment[]; receivedAt: Date };

/** Accepts Postmark's inbound webhook JSON, or a simple {from, subject, text, attachments:[{name, contentType, contentBase64}]}. */
export function parseInbound(body: Record<string, unknown>): InboundEmail {
  const b = body as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const fromRaw: string = b.FromFull?.Email ?? b.From ?? b.from ?? "";
  const from = (/<([^>]+)>/.exec(fromRaw)?.[1] ?? fromRaw).trim().toLowerCase();
  const atts = (b.Attachments ?? b.attachments ?? []) as Record<string, string>[];
  return {
    from,
    subject: b.Subject ?? b.subject ?? "",
    text: b.TextBody ?? b.text ?? "",
    receivedAt: b.Date ? new Date(b.Date) : new Date(),
    attachments: atts.map((a) => ({
      name: a.Name ?? a.name ?? "attachment",
      contentType: a.ContentType ?? a.contentType ?? "application/octet-stream",
      data: Buffer.from(a.Content ?? a.contentBase64 ?? "", "base64"),
    })),
  };
}

function icComplete(c: Candidate) {
  return IC_QUESTIONS.filter((q) => !q.optional).every((q) => c.answers?.[q.key]?.value);
}

/**
 * The resume agent: match the sender to a candidate, keep only the newest PDF,
 * attach it to the profile and move the status along the SOP.
 */
export async function handleResumeEmail(mail: InboundEmail, hintCandidateId?: number) {
  const pdf = mail.attachments.find((a) => a.contentType === "application/pdf" || a.name.toLowerCase().endsWith(".pdf"));
  if (!pdf) return { ok: false as const, reason: "No PDF attached. (Word files: convert to PDF first; next version does it automatically.)" };

  const rows = (hintCandidateId
    ? await sql()`select * from candidates where id = ${hintCandidateId}`
    : await sql()`select * from candidates where lower(email) = ${mail.from} order by updated_at desc limit 1`) as Candidate[];
  const c = rows[0];
  if (!c) return { ok: false as const, reason: `No candidate with email ${mail.from}` };

  if (c.resume_received_at && new Date(c.resume_received_at) > mail.receivedAt) {
    await logEvent(c.id, "resume", `Ignored an older resume from ${mail.from}`);
    return { ok: true as const, candidateId: c.id, kept: "existing (newer)" };
  }

  const path = `resumes/${c.id}-${mail.receivedAt.getTime()}.pdf`;
  await saveFile(path, pdf.data, "application/pdf");
  await sql()`update candidates set resume_path = ${path}, resume_text = null, resume_source = ${"email"},
    resume_received_at = ${mail.receivedAt.toISOString()}, resume_shared = true, prep = null, updated_at = now() where id = ${c.id}`;
  await logEvent(c.id, "resume", `Resume received by email from ${mail.from} (${pdf.name}) and attached`);

  if (c.status === "Resume follow up" && icComplete(c)) {
    await sql()`update candidates set status = 'Completed all info', updated_at = now() where id = ${c.id}`;
    await logEvent(c.id, "status", "Resume follow up → Completed all info (auto: IC was complete, resume now on file)");
  }
  return { ok: true as const, candidateId: c.id, kept: "new" };
}
