// The Weekday IC (info call) template, exactly as the RPS team uses it today.
// Keys are what the AI fills; labels are the literal text that gets pasted into
// the candidate dashboard's "Subjective info" box.

export type IcKey =
  | "currentCompany"
  | "noticePeriod"
  | "npNegotiable"
  | "npNegotiableTo"
  | "whySwitch"
  | "whyThisOpportunity"
  | "ctcFixed"
  | "ctcVariable"
  | "ctcEsops"
  | "expectedCtc"
  | "hikeReason"
  | "offers"
  | "offerNotAcceptingReason"
  | "seenCompanyPage"
  | "commsRating"
  | "currentLocation"
  | "locationNote"
  | "jobSearchStatus";

export type IcQuestion = {
  key: IcKey;
  n: string; // number shown in the template
  label: string; // literal template text
  ask: string; // how a recruiter would say it on the call
  recruiterOnly?: boolean; // filled by the recruiter, never by the AI
  optional?: boolean; // only needed in some cases
};

export const IC_QUESTIONS: IcQuestion[] = [
  { key: "currentCompany", n: "1", label: "Current company?", ask: "Which company are you working with currently, and since when?" },
  { key: "noticePeriod", n: "2", label: "What is your Notice Period (NP)?", ask: "What's your notice period?" },
  { key: "npNegotiable", n: "3", label: "Is it Negotiable?", ask: "Is it negotiable?" },
  { key: "npNegotiableTo", n: "4", label: "If yes, to how much?", ask: "Roughly how far could you bring it down?", optional: true },
  { key: "whySwitch", n: "5", label: "Why switch?/ Reason for leaving last job (in case not working currently)", ask: "Why are you looking for a switch right now?" },
  { key: "whyThisOpportunity", n: "6", label: "What made you like this opportunity?", ask: "What did you like about this role? The tech, the team, the domain?" },
  { key: "ctcFixed", n: "7a", label: "CTC fixed (LPA)", ask: "What's your current CTC? Could you split it into fixed, variable and ESOPs?" },
  { key: "ctcVariable", n: "7b", label: "CTC variable/bonus (LPA)", ask: "", optional: true },
  { key: "ctcEsops", n: "7c", label: "ESOPs/RSUs (L, yearly)", ask: "", optional: true },
  { key: "expectedCtc", n: "8", label: "Expected Cash Comp.", ask: "What are you expecting in your next role? A number or a range is fine." },
  { key: "hikeReason", n: "9", label: "Reason for Hike (if above 30%)?", ask: "That's above a 30% hike. What's the reasoning behind it?", optional: true },
  { key: "offers", n: "10", label: "Any offers in hand? If yes, Offer Details-", ask: "Any offers in hand, or processes in the pipeline?" },
  { key: "offerNotAcceptingReason", n: "11", label: "Reason for not accepting?", ask: "Why haven't you accepted it yet?", optional: true },
  { key: "seenCompanyPage", n: "12", label: "Have you gone through the LinkedIn/Website of the company?", ask: "Have you gone through the company's LinkedIn or website?" },
  { key: "commsRating", n: "13", label: "Comms Rating(0-10 scale) -", ask: "", recruiterOnly: true },
  { key: "currentLocation", n: "14", label: "Current Location -", ask: "Where are you based currently?" },
  { key: "locationNote", n: "15", label: "Internal note - EVEN IF they have agreed for relocation, Has candidate enquired about location type/nature of work (remote/hybrid/in-office)/professed hesitation and then agreed - comment :", ask: "", optional: true },
  { key: "jobSearchStatus", n: "-", label: "Job status (dashboard): actively / passively looking / serving notice", ask: "Are you actively looking or open to the right thing?" },
];

export const STATUSES = [
  "To be called",
  "Call scheduled for later",
  "First follow up",
  "Second follow up",
  "Final follow up",
  "Resume follow up",
  "Completed all info",
  "Not interested",
  "Info collection unresponsive",
] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_STYLE: Record<Status, string> = {
  "To be called": "bg-slate-100 text-slate-700 ring-slate-200",
  "Call scheduled for later": "bg-violet-50 text-violet-700 ring-violet-200",
  "First follow up": "bg-sky-50 text-sky-700 ring-sky-200",
  "Second follow up": "bg-blue-50 text-blue-700 ring-blue-200",
  "Final follow up": "bg-indigo-50 text-indigo-700 ring-indigo-200",
  "Resume follow up": "bg-amber-50 text-amber-800 ring-amber-200",
  "Completed all info": "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "Not interested": "bg-rose-50 text-rose-700 ring-rose-200",
  "Info collection unresponsive": "bg-red-50 text-red-700 ring-red-200",
};

export type Answer = {
  value: string | null; // short, minimal, in the team's write-up style
  evidence: string | null; // verbatim quote from the transcript backing the value
  source: "call" | "resume" | "recruiter" | null;
  unverified?: boolean; // AI quote not found in transcript: recruiter should double-check
};
export type Answers = Partial<Record<IcKey, Answer>> & {
  extra?: Record<string, Answer>; // keyed by role-specific question text
};

export type Prep = {
  snapshot: {
    name: string | null;
    currentTitle: string | null;
    currentCompany: string | null;
    totalExperienceYears: number | null;
    location: string | null;
    oneLiner: string;
  };
  gaps: { issue: string; whyItMatters: string; question: string }[];
  roleQuestions: { question: string; why: string }[];
  opener: string;
  /** The whole call as a natural script, in order. Each step lists the IC keys / extra questions it covers. */
  talkTrack?: TalkStep[];
};

export type TalkStep = { say: string; covers: string[] };

/** QA of a finished call: does each written answer match what was actually said? */
export type Audit = {
  checkedAt: string;
  items: { field: string; written: string | null; verdict: "supported" | "contradicted" | "not_in_transcript"; note: string }[];
};

export type Summary = {
  fitScore: number;
  fitRationale: string;
  greenFlags: string[];
  redFlags: string[];
  nextStep: string;
  /** null = IC incomplete; collect the missing answers first */
  suggestedStatus: Status | null;
  stillMissing: string[];
};

/** CTC = fixed + variable (ESOPs excluded), as the team computes it. */
export function parseLakhs(s: string | null | undefined): number | null {
  if (!s) return null;
  const nums = (s.match(/\d+(\.\d+)?/g) ?? []).map(Number);
  if (!nums.length) return null;
  return nums[0];
}
export function parseRange(s: string | null | undefined): [number, number] | null {
  if (!s) return null;
  const nums = (s.match(/\d+(\.\d+)?/g) ?? []).map(Number);
  if (!nums.length) return null;
  return [nums[0], nums[1] ?? nums[0]];
}
export function hikePercent(a: Answers): [number, number] | null {
  const fixed = parseLakhs(a.ctcFixed?.value);
  if (fixed == null) return null;
  const variable = parseLakhs(a.ctcVariable?.value) ?? 0;
  const ctc = fixed + variable;
  const exp = parseRange(a.expectedCtc?.value);
  if (!exp || ctc <= 0) return null;
  return [Math.round(((exp[0] - ctc) / ctc) * 100), Math.round(((exp[1] - ctc) / ctc) * 100)];
}

function v(a: Answers, k: IcKey) {
  return a[k]?.value?.trim() || "";
}

/** Renders the exact text block the RPS team pastes into the dashboard. */
export function renderWriteUp(opts: {
  date: Date;
  recruiter: string;
  company: string;
  answers: Answers;
  resumeShared: boolean | null;
  extraQuestions: string[];
}): string {
  const { answers: a } = opts;
  const d = opts.date;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = String(d.getFullYear()).slice(2);
  const resume = opts.resumeShared == null ? "" : opts.resumeShared ? "Yes" : "No";
  const ctc = `${v(a, "ctcFixed") || "  "} LPA Fixed + ${v(a, "ctcVariable") || "  "} LPA Var/Bonus + ${v(a, "ctcEsops") || "  "} L ESOPs/RSUs [yearly]`;
  const lines = [
    `${dd}-${mm}-${yy} - ${opts.recruiter} - ${opts.company}`,
    "",
    `For IC POC - Is the updated resume shared across Platform or WATI: (Yes/No) - ${resume}`,
    "(If no, pls ask candidate to send the resume by EOD so that we can take their candidature forward. If yes, please update on Candidate Dashboard)",
    "",
    " Questions for candidates:",
    `1) Current company? ${v(a, "currentCompany")}`,
    `2) What is your Notice Period (NP)? ${v(a, "noticePeriod")}`,
    `3) Is it Negotiable? ${v(a, "npNegotiable")}`,
    `4) If yes, to how much? ${v(a, "npNegotiableTo")}`,
    `5) Why switch?/ Reason for leaving last job (in case not working currently) ${v(a, "whySwitch")}`,
    `6) What made you like this opportunity? ${v(a, "whyThisOpportunity")}`,
    `7) CTC - ${ctc}`,
    `8) Expected Cash Comp. - ${v(a, "expectedCtc")}`,
    `9) Reason for Hike (if above 30%)? ${v(a, "hikeReason")}`,
    `10) Any offers in hand? If yes, Offer Details- ${v(a, "offers")}`,
    `11)Reason for not accepting? ${v(a, "offerNotAcceptingReason")}`,
    `12) Have you gone through the LinkedIn/Website of the company? ${v(a, "seenCompanyPage")}`,
    "(If no, pls ask them to go through)",
    `13) Comms Rating(0-10 scale) - ${v(a, "commsRating")}`,
    `14) Current Location - ${v(a, "currentLocation")}`,
    `15) Internal note - EVEN IF they have agreed for relocation, Has candidate enquired about location type/nature of work (remote/hybrid/in-office)/professed hesitation and then agreed - comment : ${v(a, "locationNote")}`,
    "",
    ...opts.extraQuestions.map((q) => `- ${q} ${a.extra?.[q]?.value ?? ""}`.trimEnd()),
    "--------------------------------------------------------",
  ];
  return lines.join("\n");
}


/* ---------------------------------------------------------- scoring ---- */

/** Which IC fields are required for this candidate, given the answers so far (SOP rules). */
export function requiredKeys(a: Answers): IcKey[] {
  const hike = hikePercent(a);
  const hikeHigh = hike ? Math.max(...hike) > 30 : false;
  const negotiable = /^y/i.test(a.npNegotiable?.value ?? "");
  return IC_QUESTIONS.filter((q) => {
    if (q.key === "hikeReason") return hikeHigh;
    if (q.key === "npNegotiableTo") return negotiable;
    return q.recruiterOnly || !q.optional;
  }).map((q) => q.key);
}

/** Share of required IC fields filled, 0-100. */
export function icCompleteness(a: Answers | null | undefined): number {
  const ans = a ?? {};
  const req = requiredKeys(ans);
  return Math.round((req.filter((k) => ans[k]?.value).length / req.length) * 100);
}

/**
 * The SOP status after a connected call, decided by code. Returns null when the IC is incomplete:
 * the caller must collect the missing answers (or schedule a call back) before moving the candidate on.
 */
export function sopStatus(a: Answers, resumeOnFile: boolean | null, declined: boolean): Status | null {
  if (declined) return "Not interested";
  if (icCompleteness(a) < 100) return null;
  return resumeOnFile ? "Completed all info" : "Resume follow up";
}

/** Share of filled answers that are backed by a transcript quote, 0-100. Typed-in answers have none. */
export function evidenceCoverage(a: Answers | null | undefined): number | null {
  const filled = IC_QUESTIONS.filter((q) => !q.recruiterOnly && a?.[q.key]?.value).map((q) => a![q.key]!);
  if (!filled.length) return null;
  return Math.round((filled.filter((x) => x.evidence && !x.unverified).length / filled.length) * 100);
}

export type AmPoint = { text: string; flag?: boolean };

/**
 * The few lines an account manager reads first: intent, money, notice, offers, location.
 * Built from the answers in code (no AI), so it is always in sync with the sheet.
 */
export function amSummary(a: Answers | null | undefined, status?: string): AmPoint[] {
  if (!a) return [];
  const out: AmPoint[] = [];
  const has = (k: IcKey) => !!a[k]?.value?.trim();
  const search = v(a, "jobSearchStatus").toLowerCase();
  if (status === "Not interested") out.push({ text: "Not interested", flag: true });
  else if (has("jobSearchStatus") || has("currentCompany")) out.push({ text: `Interested${search ? ` · ${v(a, "jobSearchStatus").toLowerCase()}` : ""}` });

  const fixed = parseLakhs(a.ctcFixed?.value);
  const variable = parseLakhs(a.ctcVariable?.value) ?? 0;
  const exp = v(a, "expectedCtc");
  if (fixed != null || exp) {
    const hike = hikePercent(a);
    const ctc = fixed != null ? `${+(fixed + variable).toFixed(1)} LPA${variable ? ` (${fixed} + ${variable})` : ""}` : "CTC not shared";
    const hikeText = hike ? ` · ${hike[0] === hike[1] ? hike[0] : `${hike[0]}-${hike[1]}`}% hike` : "";
    out.push({ text: `${ctc} → expects ${exp || "not shared"}${hikeText}`, flag: !!hike && Math.max(...hike) > 30 });
  }

  const np = v(a, "noticePeriod");
  if (search.includes("serving")) out.push({ text: `Serving notice${np ? ` · ${np}` : ""}`, flag: true });
  else if (np) {
    const to = v(a, "npNegotiableTo");
    const immediate = /immediate|^0\b/i.test(np);
    out.push({ text: immediate ? "Immediate joiner" : `Notice ${np}${to && /yes/i.test(v(a, "npNegotiable")) ? `, negotiable to ${to}` : ""}`, flag: parseLakhs(np) != null && (parseLakhs(np) ?? 0) >= 90 });
  }

  const offers = v(a, "offers");
  if (offers && !/^no\b/i.test(offers)) out.push({ text: `Offer: ${offers}`, flag: true });

  const loc = v(a, "currentLocation");
  if (loc) {
    const note = v(a, "locationNote");
    const hesitant = note && !/^no hesitation/i.test(note);
    out.push({ text: `${loc}${hesitant ? ` · ${note}` : ""}`, flag: !!hesitant });
  }
  return out;
}

const SHORT_LABEL: Partial<Record<IcKey, string>> = {
  npNegotiableTo: "Notice negotiable to", whySwitch: "Why switch", whyThisOpportunity: "Why this role", ctcFixed: "CTC fixed",
  ctcVariable: "CTC variable", ctcEsops: "ESOPs", expectedCtc: "Expected CTC", hikeReason: "Hike reason", offers: "Offers in hand",
  offerNotAcceptingReason: "Why not accepting the offer", seenCompanyPage: "Seen company page", commsRating: "Comms rating",
  currentLocation: "Current location", locationNote: "Location note", jobSearchStatus: "Job search status", noticePeriod: "Notice period",
  npNegotiable: "Notice negotiable", currentCompany: "Current company",
};
/** A short, human label for metrics and QA lists (the full labels are the team's template text). */
export function shortLabel(key: string): string {
  return SHORT_LABEL[key as IcKey] ?? key;
}
