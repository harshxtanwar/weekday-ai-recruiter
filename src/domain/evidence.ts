import type { Answer, Answers, IcKey } from "./ic";

export type Extracted = { value: string | null; evidence: string | null };

const norm = (s: string) => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/** True if the quote appears in the transcript (ignoring case and punctuation). */
export function quoteInTranscript(quote: string | null, transcript: string): boolean {
  if (!quote) return false;
  const q = norm(quote);
  return q.length > 0 && norm(transcript).includes(q);
}

/**
 * Merge AI-extracted answers into the current ones. The guardrails live here, in code:
 *  1. a field the recruiter edited by hand is never overwritten;
 *  2. no value → keep what we had;
 *  3. a value whose quote is not in the transcript is kept but marked unverified.
 */
export function mergeExtracted(
  current: Answers,
  fields: Partial<Record<IcKey, Extracted>>,
  extras: { question: string; value: string | null; evidence: string | null }[],
  transcript: string,
): Answers {
  const accept = (prev: Answer | undefined, x: Extracted | undefined): Answer | undefined => {
    if (prev?.source === "recruiter") return prev;
    if (!x?.value) return prev;
    const verified = quoteInTranscript(x.evidence, transcript);
    return { value: x.value, evidence: x.evidence, source: "call", ...(verified ? {} : { unverified: true }) };
  };
  const out: Answers = { ...current, extra: { ...(current.extra ?? {}) } };
  for (const [k, x] of Object.entries(fields) as [IcKey, Extracted][]) {
    const next = accept(current[k], x);
    if (next) out[k] = next;
  }
  for (const e of extras) {
    const next = accept(current.extra?.[e.question], e);
    if (next) out.extra![e.question] = next;
  }
  return out;
}
