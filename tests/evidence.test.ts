import { describe, expect, it } from "vitest";
import { mergeExtracted, quoteInTranscript } from "@/domain/evidence";

const T = "Recruiter: Notice period?\nCandidate: It's 60 days, I can try for 45.";

describe("quoteInTranscript", () => {
  it("ignores case and punctuation", () => expect(quoteInTranscript("its 60 DAYS", T)).toBe(true));
  it("rejects quotes that were never said", () => expect(quoteInTranscript("90 days", T)).toBe(false));
});

describe("mergeExtracted guardrails", () => {
  it("marks a value unverified when its quote is not in the transcript", () => {
    const out = mergeExtracted({}, { noticePeriod: { value: "90 days", evidence: "90 days" } }, [], T);
    expect(out.noticePeriod?.unverified).toBe(true);
  });
  it("never overwrites a field the recruiter typed", () => {
    const typed = { value: "45 days", evidence: null, source: "recruiter" as const };
    const out = mergeExtracted({ noticePeriod: typed }, { noticePeriod: { value: "60 days", evidence: "60 days" } }, [], T);
    expect(out.noticePeriod).toEqual(typed);
  });
  it("keeps the old value when the model returns null", () => {
    const prev = { value: "60 days", evidence: "60 days", source: "call" as const };
    expect(mergeExtracted({ noticePeriod: prev }, { noticePeriod: { value: null, evidence: null } }, [], T).noticePeriod).toEqual(prev);
  });
});
