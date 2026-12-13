import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { mergeExtracted } from "@/domain/evidence";
import { IC_QUESTIONS, STATUSES, hikePercent, type Answers, type Audit, type IcKey, type Prep, type Summary } from "@/domain/ic";
import { costUsd, type AiStep } from "@/domain/pricing";
import type { AiUsageRepository } from "../repositories/AiUsageRepository";
import type { Job } from "../repositories/models";
import { FileStore } from "../storage/FileStore";

type Resume = { text?: string | null; path?: string | null };
type Effort = "low" | "medium" | "high";

/** Model per step. AI_MODEL overrides all (for side-by-side tests). Haiku has no server-side fallback. */
// Tested side by side: Haiku matched Sonnet on a clean scripted call but missed "offer in hand" on a real one,
// invented a career gap in the script and misread the hike reason in the summary. Sonnet for every step.
const MODELS: Record<AiStep, string> = { prep: "claude-sonnet-5-5", extract: "claude-sonnet-5-5", summary: "claude-sonnet-5-5", audit: "claude-sonnet-5-5" };
const modelFor = (step: AiStep) => process.env.AI_MODEL ?? MODELS[step];

const SYSTEM = `You are the AI co-pilot for Weekday's Recruiter Phone Screening (RPS) team in India.
Callers phone candidates who replied "interested" to an outreach campaign, collect a fixed set of "IC" (info call)
answers for a client company, then paste a write-up into the candidate dashboard.
House style: minimal and crisp, like "45 days", "Yes", "No, one in pipeline", "Bangalore". Money is in LPA.
Never invent facts: if something was not said, leave it null.`;

const AI_KEYS = IC_QUESTIONS.filter((q) => !q.recruiterOnly).map((q) => q.key);

/* ------------------------------------------------------------ schemas ---- */

const PrepSchema = z.object({
  snapshot: z.object({
    name: z.string().nullable(),
    currentTitle: z.string().nullable(),
    currentCompany: z.string().nullable(),
    totalExperienceYears: z.number().nullable(),
    location: z.string().nullable(),
    oneLiner: z.string().describe("One sentence the caller reads in 3 seconds"),
  }),
  gaps: z
    .array(z.object({
      issue: z.string().describe("Under 12 words, with dates, e.g. 'Not working since Jan 2026 (11 months)'"),
      whyItMatters: z.string().describe("Under 15 words"),
      question: z.string().describe("Open, non-leading, under 25 words"),
    }))
    .describe("1-3 items, most important first. Career timeline issues first, then fit vs the JD."),
  roleQuestions: z
    .array(z.object({ question: z.string().describe("Under 18 words"), why: z.string().describe("Under 10 words") }))
    .describe("2-3 broad role questions from the JD's must-haves a non-technical caller can ask"),
  opener: z.string().describe("2 sentences. Use the literal token {caller} for the caller's name."),
  talkTrack: z
    .array(z.object({
      say: z.string().describe("What the caller says, natural and conversational, 1-2 sentences"),
      covers: z.array(z.string()).describe("IC keys this step collects, and/or 'extra:<exact extra question>' / 'probe'"),
    }))
    .describe(`The whole call as 8-12 steps in a natural order, so no IC question is forgotten.
Group related questions (notice period + negotiable; CTC split + expectation + hike reason). Weave the probe and the
client's extra questions in where they fit. End with the resume check and a polite close.`),
});

const AnswerSchema = z.object({ value: z.string().nullable(), evidence: z.string().nullable() });
const ExtractSchema = z.object({
  answers: z.object(Object.fromEntries(AI_KEYS.map((k) => [k, AnswerSchema])) as Record<IcKey, typeof AnswerSchema>),
  extra: z.array(z.object({ question: z.string(), value: z.string().nullable(), evidence: z.string().nullable() })),
});

const SummarySchema = z.object({
  fitScore: z.number().describe("0-100 against the JD. Calibrated, not generous."),
  fitRationale: z.string().describe("Max 2 short sentences"),
  greenFlags: z.array(z.string()).describe("Max 4, each under 12 words"),
  redFlags: z.array(z.string()).describe("Max 4, each under 12 words"),
  nextStep: z.string().describe("One concrete action, under 20 words"),
  suggestedStatus: z.enum(STATUSES),
  stillMissing: z.array(z.string()),
});

const AuditSchema = z.object({
  items: z.array(z.object({
    field: z.string(),
    written: z.string().nullable(),
    verdict: z.enum(["supported", "contradicted", "not_in_transcript"]),
    note: z.string().describe("Under 15 words; for contradictions say what the candidate actually said"),
  })),
});

/* ------------------------------------------------------------ service ---- */

/** Every Claude call in the app goes through this class. */
export class ScreeningAI {
  private client: Anthropic | null = null;
  constructor(private files: FileStore, private usage: AiUsageRepository) {}

  private api() {
    return (this.client ??= new Anthropic());
  }

  /** Every Claude request goes through here, and every one is metered: tokens, cost, latency, per candidate. */
  private async call<T extends z.ZodType>(candidateId: number, step: AiStep, schema: T, content: Anthropic.Beta.BetaContentBlockParam[], effort: Effort): Promise<z.infer<T>> {
    const started = Date.now();
    const res = await this.api().beta.messages.parse({
      model: modelFor(step),
      max_tokens: 16000,
      ...(modelFor(step).includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }), // on a refusal, retry on a fallback model
      system: SYSTEM,
      output_config: { effort, format: betaZodOutputFormat(schema) },
      messages: [{ role: "user", content }],
    });
    const u = {
      input: res.usage.input_tokens,
      output: res.usage.output_tokens, // includes thinking tokens
      cacheRead: res.usage.cache_read_input_tokens ?? 0,
      cacheWrite: res.usage.cache_creation_input_tokens ?? 0,
    };
    await this.usage.log(candidateId, step, res.model, u, costUsd(res.model, u), Date.now() - started).catch(() => {});
    if (res.stop_reason === "refusal") throw new Error("The model declined this request.");
    if (res.stop_reason === "max_tokens") throw new Error("The model ran out of output tokens.");
    if (!res.parsed_output) throw new Error("Could not parse the model output.");
    return res.parsed_output as z.infer<T>;
  }

  private async resumeBlock(resume: Resume): Promise<Anthropic.Beta.BetaContentBlockParam> {
    const file = resume.path ? await this.files.read(resume.path) : null;
    if (file) return { type: "document", source: { type: "base64", media_type: "application/pdf", data: file.data.toString("base64") }, title: "Resume" };
    return { type: "text", text: `<resume>\n${resume.text ?? "(no resume)"}\n</resume>` };
  }

  private jobBlock(job: Job) {
    return `<job company="${job.company}" role="${job.role}" location="${job.location}">\n${job.jd}\n</job>
<client_extra_questions>\n${job.extra_questions.map((q) => `- ${q}`).join("\n") || "(none)"}\n</client_extra_questions>`;
  }

  /** Before the call: brief, probes and a talk track that covers every IC question. */
  async prep(candidateId: number, job: Job, resume: Resume): Promise<Prep> {
    const keys = IC_QUESTIONS.map((q) => `${q.key}: ${q.label}`).join("\n");
    return this.call(candidateId, "prep", PrepSchema, [
      await this.resumeBlock(resume),
      {
        type: "text",
        text: `${this.jobBlock(job)}\n<ic_keys>\n${keys}\n</ic_keys>\n
Today is ${new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}.
Prepare a caller for a 5-minute phone screen. Keep everything short and scannable.
Check the career timeline against today's date and list, with dates and durations:
- currently not working (last role ended, e.g. "Not working since Mar 2026, 9 months");
- gaps of 3+ months between roles;
- short stints under 1 year;
- total experience vs the JD's requirement.
The talk track must cover every IC key except commsRating and locationNote.`,
      },
    ], "medium");
  }

  /** During the call: transcript → IC answers, each with a quote. Guardrails applied in mergeExtracted. */
  async extract(candidateId: number, job: Job, prep: Prep | null, transcript: string, current: Answers): Promise<Answers> {
    const extras = [...job.extra_questions, ...(prep?.gaps.map((g) => g.question) ?? []), ...(prep?.roleQuestions.map((r) => r.question) ?? [])];
    const out = await this.call(candidateId, "extract", ExtractSchema, [{
      type: "text",
      text: `${this.jobBlock(job)}
<ic_fields>\n${IC_QUESTIONS.filter((q) => !q.recruiterOnly).map((q) => `${q.key}: ${q.label}`).join("\n")}\n</ic_fields>
<extra_questions>\n${extras.map((q) => `- ${q}`).join("\n")}\n</extra_questions>
<transcript>\n${transcript}\n</transcript>

Live phone screen, speech-to-text, may be messy or Hinglish. Fill every field the candidate actually answered.
- ctcFixed / ctcVariable / ctcEsops / expectedCtc: numbers in LPA ("18", "25-28 LPA").
- npNegotiable: Yes / No / Not sure. jobSearchStatus: Actively looking / Passively looking / Serving notice.
- locationNote: hesitation or questions about remote/hybrid/office before agreeing; else null.
- evidence: a short exact snippet from the transcript. If you cannot quote it, value must be null.
- extra: one entry per extra question discussed, question text copied exactly.`,
    }], "low");
    return mergeExtracted(current, out.answers, out.extra, transcript);
  }

  /** After the call: fit against the JD and the SOP status. */
  async summarize(candidateId: number, job: Job, resume: Resume, prep: Prep | null, answers: Answers, transcript: string, resumeOnFile: boolean | null, priorIc: string | null): Promise<Summary> {
    const hike = hikePercent(answers);
    return this.call(candidateId, "summary", SummarySchema, [
      await this.resumeBlock(resume),
      {
        type: "text",
        text: `${this.jobBlock(job)}
<prep>${JSON.stringify(prep)}</prep>
<ic_answers>${JSON.stringify(answers)}</ic_answers>
<previous_ic>${priorIc || "(none)"}</previous_ic>
<computed>hike_percent=${hike ? `${hike[0]}..${hike[1]}` : "unknown"}; resume_on_file=${resumeOnFile}</computed>
<transcript>\n${transcript || "(none)"}\n</transcript>

Write the screening summary for the account manager. SOP: "Completed all info" only if IC complete AND resume on file;
"Resume follow up" if info collected but no resume; "Not interested" if declined. Flag: hike above 30% without reason,
location refusals (say "check with AM", never auto-reject), answers contradicting the resume or the previous IC.`,
      },
    ], "medium");
  }

  /** QA for admins: does each written answer match what the candidate actually said? */
  async audit(candidateId: number, answers: Answers, transcript: string): Promise<Audit> {
    const written = Object.fromEntries(IC_QUESTIONS.filter((q) => !q.recruiterOnly).map((q) => [q.key, answers[q.key]?.value ?? null]));
    const out = await this.call(candidateId, "audit", AuditSchema, [{
      type: "text",
      text: `<written_ic>${JSON.stringify(written)}</written_ic>\n<transcript>\n${transcript}\n</transcript>

A caller wrote these IC answers after the call. Check each non-null one against the transcript:
supported (the candidate said it), contradicted (the candidate said something different), not_in_transcript (never discussed).
Return one item per non-null field, using the field key.`,
    }], "low");
    return { checkedAt: new Date().toISOString(), items: out.items };
  }
}
