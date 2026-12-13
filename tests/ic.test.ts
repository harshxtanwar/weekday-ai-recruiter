import { describe, expect, it } from "vitest";
import { evidenceCoverage, hikePercent, icCompleteness, renderWriteUp, requiredKeys, type Answers, amSummary } from "@/domain/ic";

const a = (value: string, evidence: string | null = value): { value: string; evidence: string | null; source: "call" } => ({ value, evidence, source: "call" });

describe("hikePercent", () => {
  it("uses fixed + variable as CTC and excludes ESOPs", () => {
    expect(hikePercent({ ctcFixed: a("18"), ctcVariable: a("4"), ctcEsops: a("10"), expectedCtc: a("25 LPA") })).toEqual([14, 14]);
  });
  it("handles a range", () => {
    expect(hikePercent({ ctcFixed: a("20"), expectedCtc: a("26-28 LPA") })).toEqual([30, 40]);
  });
  it("is null without numbers", () => {
    expect(hikePercent({ ctcFixed: a("not shared") })).toBeNull();
  });
});

describe("requiredKeys (SOP)", () => {
  it("requires a hike reason only above 30%", () => {
    expect(requiredKeys({ ctcFixed: a("20"), expectedCtc: a("25") })).not.toContain("hikeReason");
    expect(requiredKeys({ ctcFixed: a("20"), expectedCtc: a("30") })).toContain("hikeReason");
  });
  it("requires 'negotiable to' only when notice is negotiable", () => {
    expect(requiredKeys({ npNegotiable: a("No") })).not.toContain("npNegotiableTo");
    expect(requiredKeys({ npNegotiable: a("Yes") })).toContain("npNegotiableTo");
  });
});

describe("icCompleteness / evidenceCoverage", () => {
  it("is 0 for an empty sheet", () => expect(icCompleteness({})).toBe(0));
  it("counts typed answers as not backed by the call", () => {
    const ans: Answers = { currentCompany: a("Acme"), noticePeriod: { value: "30 days", evidence: null, source: "recruiter" } };
    expect(evidenceCoverage(ans)).toBe(50);
  });
});

describe("renderWriteUp", () => {
  it("renders the team template header and CTC line", () => {
    const text = renderWriteUp({
      date: new Date("2026-12-12"), recruiter: "Harsh", company: "Bruno",
      answers: { ctcFixed: a("8.3"), ctcVariable: a("0") }, resumeShared: true, extraQuestions: ["WFO from HSR?"],
    });
    expect(text.split("\n")[0]).toBe("12-12-26 - Harsh - Bruno");
    expect(text).toContain("7) CTC - 8.3 LPA Fixed + 0 LPA Var/Bonus");
    expect(text).toContain("- WFO from HSR?");
  });
});

describe("amSummary", () => {
  const ans = (value: string) => ({ value, evidence: null, source: "call" as const });
  it("states intent, money with hike, notice and flags an offer", () => {
    const pts = amSummary({
      currentCompany: ans("Veritrust"), jobSearchStatus: ans("Actively looking"),
      ctcFixed: ans("22"), ctcVariable: ans("2"), expectedCtc: ans("40 LPA"),
      noticePeriod: ans("60 days"), npNegotiable: ans("Yes"), npNegotiableTo: ans("45 days"),
      offers: ans("Yes, strategy role"), currentLocation: ans("Bangalore"), locationNote: ans("No hesitation"),
    });
    expect(pts.map((p) => p.text)).toEqual([
      "Interested · actively looking",
      "24 LPA (22 + 2) → expects 40 LPA · 67% hike",
      "Notice 60 days, negotiable to 45 days",
      "Offer: Yes, strategy role",
      "Bangalore",
    ]);
    expect(pts[1].flag).toBe(true);
    expect(pts[3].flag).toBe(true);
  });
  it("calls out serving notice and immediate joiners", () => {
    expect(amSummary({ jobSearchStatus: ans("Serving notice"), noticePeriod: ans("30 days") })[1].text).toBe("Serving notice · 30 days");
    expect(amSummary({ currentCompany: ans("x"), noticePeriod: ans("Immediate") })[1].text).toBe("Immediate joiner");
  });
});
