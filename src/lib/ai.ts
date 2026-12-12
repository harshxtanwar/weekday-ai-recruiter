import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { Job } from "./db";
import { readFile } from "./files";
import {
  IC_QUESTIONS,
  STATUSES,
  hikePercent,
  type Answer,
  type Answers,
  type IcKey,
  type Prep,
  type Summary,
} from "./ic";

const MODEL = "claude-opus-5-5";
let _client: Anthropic | null = null;
const getClient = () => (_client ??= new Anthropic());

type Resume = { text?: string | null; path?: string | null };
type Effort = "low" | "medium" | "high";

const SYSTEM = `You are the AI co-pilot for Weekday's Recruiter Phone Screening (RPS) team in India.
Weekday recruiters call candidates who replied to outbound campaigns and collect a fixed set of
"IC" (info call) answers for a client company, then paste a write-up into the candidate dashboard.
House style for answers: minimal and crisp, like "45 days", "Yes", "30 days", "No, one in pipeline",
"Bangalore". Money is in LPA (lakhs per annum). Never invent facts: if something was not said, leave it null.`;

async function resumeBlocks(resume: Resume): Promise<Anthropic.Beta.BetaContentBlockParam[]> {
  const file = resume.path ? await readFile(resume.path) : null;
  if (file) {
    return [
      {
        type: "document",
        source: { type: "base64", media_type: "application/pdf", data: file.data.toString("base64") },
        title: "Candidate resume",
      },
    ];
  }
  return [{ type: "text", text: `<resume>\n${resume.text ?? "(no resume provided)"}\n</resume>` }];
}

function jobBlock(job: Job) {
  return `<job company="${job.company}" role="${job.role}" location="${job.location}">
${job.jd}
</job>
<client_extra_questions>
${job.extra_questions.map((q) => `- ${q}`).join("\n") || "(none)"}
</client_extra_questions>`;
}

async function call<T extends z.ZodType>(
  schema: T,
  content: Anthropic.Beta.BetaContentBlockParam[],
  effort: Effort,
): Promise<z.infer<T>> {
  const res = await getClient().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEM,
    output_config: { effort, format: betaZodOutputFormat(schema) },
    messages: [{ role: "user", content }],
  });
  if (res.stop_reason === "refusal") throw new Error("The model declined this request.");
  if (res.stop_reason === "max_tokens") throw new Error("The model ran out of output tokens.");
  if (!res.parsed_output) throw new Error("Could not parse the model output.");
  return res.parsed_output as z.infer<T>;
}

/* ---------------------------------------------------------------- prep ---- */

const PrepSchema = z.object({
  snapshot: z.object({
    name: z.string().nullable(),
    currentTitle: z.string().nullable(),
    currentCompany: z.string().nullable(),
    totalExperienceYears: z.number().nullable(),
    location: z.string().nullable(),
    oneLiner: z.string().describe("One sentence a recruiter can read in 3 seconds before dialing."),
  }),
  gaps: z
    .array(
      z.object({
        issue: z.string().describe("Headline under 10 words, e.g. 'Experience below the 6+ yrs asked'"),
        whyItMatters: z.string().describe("Under 15 words"),
        question: z.string().describe("A broad, open, non-leading question under 25 words that lets the candidate explain"),
      }),
    )
    .describe("1-2 things worth probing: experience vs the JD, employment gaps, short stints, resume inconsistencies, missing must-haves. Broad, not nit-picky."),
  roleQuestions: z
    .array(z.object({ question: z.string().describe("Under 18 words, open-ended"), why: z.string().describe("Under 10 words") }))
    .describe("2-3 broad role questions from the JD's must-haves that a non-technical recruiter can ask and judge."),
  opener: z.string().describe("A 2-sentence call opener: 'Hi <name>, this is <recruiter> from Weekday, calling on behalf of <company> for the <role> role...'"),
});

export async function prepScreen(job: Job, resume: Resume): Promise<Prep> {
  return call(
    PrepSchema,
    [
      ...(await resumeBlocks(resume)),
      {
        type: "text",
        text: `${jobBlock(job)}

Prepare this recruiter for a 5-minute phone screen. Read the resume against the JD.
Keep everything short and scannable. Pick the 1-2 broad things worth probing; ask open questions, don't interrogate.
The standard 15 IC questions and the client's extra questions are asked anyway; do not repeat them in roleQuestions.`,
      },
    ],
    "medium",
  );
}

/* ------------------------------------------------------------- extract ---- */

const AnswerSchema = z.object({
  value: z.string().nullable(),
  evidence: z.string().nullable().describe("Short verbatim quote from the transcript that supports the value"),
});
const AI_KEYS = IC_QUESTIONS.filter((q) => !q.recruiterOnly).map((q) => q.key);
const ExtractSchema = z.object({
  answers: z.object(Object.fromEntries(AI_KEYS.map((k) => [k, AnswerSchema])) as Record<IcKey, typeof AnswerSchema>),
  extra: z.array(z.object({ question: z.string(), value: z.string().nullable(), evidence: z.string().nullable() })),
});

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/**
 * Fills IC answers from a (possibly partial, live) call transcript.
 * Guardrails: every value must carry a verbatim quote; values whose quote is not
 * found in the transcript are marked unverified, and anything the recruiter typed
 * by hand is never overwritten.
 */
export async function extractAnswers(
  job: Job,
  prep: Prep | null,
  transcript: string,
  current: Answers,
): Promise<Answers> {
  const qs = IC_QUESTIONS.filter((q) => !q.recruiterOnly)
    .map((q) => `${q.key}: ${q.label}`)
    .join("\n");
  const extras = [...job.extra_questions, ...(prep?.roleQuestions.map((r) => r.question) ?? []), ...(prep?.gaps.map((g) => g.question) ?? [])];
  const out = await call(
    ExtractSchema,
    [
      {
        type: "text",
        text: `${jobBlock(job)}

<ic_fields>
${qs}
</ic_fields>
<extra_questions>
${extras.map((q) => `- ${q}`).join("\n")}
</extra_questions>
<transcript>
${transcript}
</transcript>

The transcript is a live phone screen (speech-to-text, may be messy, Hindi/English mix, speaker labels may be missing).
Fill every field the candidate actually answered. Rules:
- value: minimal house style. For ctcFixed/ctcVariable/ctcEsops/expectedCtc give numbers in LPA ("18", "4", "25-28 LPA").
- npNegotiable: "Yes"/"No"/"Not sure". npNegotiableTo only if a number was given.
- jobSearchStatus: "Actively looking" / "Passively looking" / "Serving notice" only if stated or clearly implied.
- locationNote: note any hesitation or questions about remote/hybrid/office before agreeing; else null.
- hikeReason / offerNotAcceptingReason: only if discussed.
- evidence: copy a short exact snippet from the transcript. If you cannot quote it, the value must be null.
- extra: one entry per extra question that was discussed (use the question text exactly).`,
      },
    ],
    "low",
  );

  const t = norm(transcript);
  const result: Answers = { ...current, extra: { ...(current.extra ?? {}) } };
  const accept = (prev: Answer | undefined, val: string | null, ev: string | null): Answer | undefined => {
    if (prev?.source === "recruiter") return prev; // never overwrite the human
    if (!val) return prev;
    const verified = !!ev && t.includes(norm(ev));
    return { value: val, evidence: ev, source: "call", ...(verified ? {} : { unverified: true }) } as Answer;
  };
  for (const k of AI_KEYS) {
    const a = out.answers[k];
    const next = accept(current[k], a?.value ?? null, a?.evidence ?? null);
    if (next) result[k] = next;
  }
  for (const e of out.extra) {
    const next = accept(current.extra?.[e.question], e.value, e.evidence);
    if (next) result.extra![e.question] = next;
  }
  return result;
}

/* ------------------------------------------------------------- summary ---- */

const SummarySchema = z.object({
  fitScore: z.number().describe("0-100 fit against the JD based on resume + call. Be calibrated, not generous."),
  fitRationale: z.string().describe("Max 2 short sentences"),
  greenFlags: z.array(z.string()).describe("Max 4, each under 12 words"),
  redFlags: z.array(z.string()).describe("Max 4, each under 12 words"),
  nextStep: z.string().describe("One concrete next action, under 20 words"),
  suggestedStatus: z.enum(STATUSES),
  stillMissing: z.array(z.string()).describe("IC questions or client questions still unanswered that the recruiter should follow up on"),
});

export async function summarize(
  job: Job,
  resume: Resume,
  prep: Prep | null,
  answers: Answers,
  transcript: string,
  resumeShared: boolean | null,
  priorIc: string | null,
): Promise<Summary> {
  const hike = hikePercent(answers);
  return call(
    SummarySchema,
    [
      ...(await resumeBlocks(resume)),
      {
        type: "text",
        text: `${jobBlock(job)}

<prep>${JSON.stringify(prep)}</prep>
<ic_answers>${JSON.stringify(answers)}</ic_answers>
<previous_ic_by_another_recruiter>${priorIc || "(none)"}</previous_ic_by_another_recruiter>
<computed>hike_percent_range=${hike ? `${hike[0]}..${hike[1]}` : "unknown"}; resume_on_file=${resumeShared}</computed>
<transcript>
${transcript || "(no transcript)"}
</transcript>

Write the structured screening summary for the account manager.
Status rules (Weekday RPS): "Completed all info" only if the IC is complete AND resume is on file;
"Resume follow up" if info collected but no resume (or a mandatory GitHub/portfolio link is missing);
"Not interested" if the candidate declined. Flag: hike above 30% without a reason, location/relocation
refusals (do not auto-reject; say "check with account manager"), answers that contradict the resume,
answers that changed vs the previous IC (name the old and new value), seniority mismatch with the JD.`,
      },
    ],
    "medium",
  );
}
