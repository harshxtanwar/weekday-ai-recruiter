import { describe, expect, it } from "vitest";
import type { Prep } from "@/domain/ic";
import { currentStep, trackProgress } from "@/domain/talk-track";

const prep = {
  snapshot: { name: null, currentTitle: null, currentCompany: null, totalExperienceYears: null, location: null, oneLiner: "" },
  gaps: [{ issue: "", whyItMatters: "", question: "Tell me about your experience" }],
  roleQuestions: [],
  opener: "",
  talkTrack: [
    { say: "Current company?", covers: ["currentCompany"] },
    { say: "Notice?", covers: ["noticePeriod", "npNegotiable"] },
    { say: "Experience?", covers: ["probe"] },
    { say: "Thanks!", covers: [] },
  ],
} satisfies Prep;

const v = (value: string) => ({ value, evidence: value, source: "call" as const });

describe("talk track progress", () => {
  it("tracks done / partial / todo per step", () => {
    const s = trackProgress(prep, { currentCompany: v("Acme"), noticePeriod: v("30 days") });
    expect(s).toEqual(["done", "partial", "todo", "todo"]);
    expect(currentStep(s)).toBe(1);
  });
  it("uses the gap question for the probe step", () => {
    const s = trackProgress(prep, { extra: { "Tell me about your experience": v("2 yrs") } });
    expect(s[2]).toBe("done");
  });
});
