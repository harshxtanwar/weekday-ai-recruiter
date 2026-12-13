// Calls already made today by the team. Each call is a spec: what the recruiter asked,
// what the candidate said, and what the caller wrote. From it we build a transcript and
// the IC answers. Rakesh writes answers without listening; the admin QA should catch him.

const Q = {
  currentCompany: "Which company are you with right now?",
  noticePeriod: "What's your notice period?",
  npNegotiable: "Is it negotiable?",
  npNegotiableTo: "How far could you bring it down?",
  whySwitch: "Why are you looking for a switch?",
  whyThisOpportunity: "What did you like about this role?",
  ctcFixed: "What's your current CTC, fixed and variable?",
  ctcVariable: null,
  ctcEsops: null,
  expectedCtc: "What are you expecting next?",
  hikeReason: "That's a big jump. What's the reasoning?",
  offers: "Any offers in hand?",
  seenCompanyPage: "Have you gone through Kestrel Pay's website or LinkedIn?",
  currentLocation: "Where are you based?",
  locationNote: null,
  jobSearchStatus: "Are you actively looking?",
};

const HYBRID = "Okay with hybrid (3 days/week) from HSR, Bangalore?";
const LED = "How many engineers have you directly led, and for how long?";
const DESIGN = "Have you owned system design for a high-throughput payments/fintech system?";
const EXTRA_Q = { [HYBRID]: "The role is hybrid, three days from HSR. Is that okay?", [LED]: "How many engineers have you directly led?", [DESIGN]: "Have you owned system design for a high-throughput payments system?" };

/**
 * said: { key: [what the candidate said, value written] }
 * typed: { key: value } written by the caller with no basis in the call (overrides)
 */
function buildCall({ said, extra = {}, typed = {}, comms }) {
  const lines = ["Recruiter: Hi, this is from Weekday, calling about the Tech Lead Backend role at Kestrel Pay. Is this a good time?", "Candidate: Yes, go ahead."];
  const answers = {};
  for (const [key, [quote, value]] of Object.entries(said)) {
    if (Q[key]) lines.push(`Recruiter: ${Q[key]}`);
    lines.push(`Candidate: ${quote}`);
    answers[key] = { value, evidence: quote, source: "call" };
  }
  answers.extra = {};
  for (const [q, [quote, value]] of Object.entries(extra)) {
    lines.push(`Recruiter: ${EXTRA_Q[q]}`, `Candidate: ${quote}`);
    answers.extra[q] = { value, evidence: quote, source: "call" };
  }
  for (const [key, value] of Object.entries(typed)) answers[key] = { value, evidence: null, source: "recruiter" };
  if (comms) answers.commsRating = { value: comms, evidence: null, source: "recruiter" };
  lines.push("Recruiter: Thanks, we'll share your profile and get back.");
  return { transcript: lines.join("\n") + "\n", answers };
}

const resume = (name, line) => `${name}\nBangalore, India\n\nEXPERIENCE\n${line}`;

export const TEAM = [
  /* ---------------- Priya: careful, complete, evidence-backed ---------------- */
  {
    caller: "Priya", name: "Karan Malhotra", status: "Completed all info", resume: resume("Karan Malhotra", "Staff Engineer, Ledgerly (2019 - Present): payments ledger, team of 5"),
    dials: 1, ...buildCall({
      said: {
        currentCompany: ["I'm a staff engineer at Ledgerly.", "Ledgerly (Staff Engineer)"],
        noticePeriod: ["Sixty days.", "60 days"],
        npNegotiable: ["Yes, I can negotiate it.", "Yes"],
        npNegotiableTo: ["Probably thirty days.", "30 days"],
        whySwitch: ["I want to own a payouts platform end to end.", "wants end-to-end ownership of payouts"],
        whyThisOpportunity: ["Payouts at SMB scale is exactly my area.", "payouts domain fit"],
        ctcFixed: ["44 fixed and 4 variable, no ESOPs.", "44"],
        expectedCtc: ["Around 55.", "55 LPA"],
        offers: ["No offers right now.", "No"],
        seenCompanyPage: ["Yes, I read the website.", "Yes"],
        currentLocation: ["Bangalore, Indiranagar.", "Bangalore"],
        jobSearchStatus: ["Yes, actively.", "Actively looking"],
      },
      extra: { [HYBRID]: ["Yes, that works.", "Yes"], [LED]: ["Five engineers for three years.", "5, ~3 years"], [DESIGN]: ["Yes, our ledger does 8k TPS.", "Yes, ledger at 8k TPS"] },
      comms: "9",
    }),
    extraAnswers: { ctcVariable: "4", ctcEsops: "0" },
  },
  {
    caller: "Priya", name: "Nisha Rao", status: "Completed all info", resume: resume("Nisha Rao", "Senior Engineer, Finvolve (2018 - Present): lending APIs, mentors 3"),
    dials: 2, ...buildCall({
      said: {
        currentCompany: ["Finvolve, senior engineer.", "Finvolve (Senior Engineer)"],
        noticePeriod: ["Thirty days.", "30 days"],
        npNegotiable: ["No, it's fixed.", "No"],
        whySwitch: ["I want to move into a lead role.", "wants a lead role"],
        whyThisOpportunity: ["The team size and the payments problem.", "team size and payments problem"],
        ctcFixed: ["36 fixed, 3 variable.", "36"],
        expectedCtc: ["48 to 50.", "48-50 LPA"],
        hikeReason: ["It's a step up to tech lead.", "step up to lead"],
        offers: ["One offer from a bank, I'm not keen.", "One offer (bank), not keen"],
        seenCompanyPage: ["Yes.", "Yes"],
        currentLocation: ["Bangalore.", "Bangalore"],
        jobSearchStatus: ["Actively looking.", "Actively looking"],
      },
      extra: { [HYBRID]: ["Yes.", "Yes"], [LED]: ["I mentor three juniors, no formal reports.", "Mentors 3, no formal reports"], [DESIGN]: ["Lending APIs, around 2k TPS.", "Lending APIs ~2k TPS"] },
      comms: "8",
    }),
    extraAnswers: { ctcVariable: "3", ctcEsops: "0" },
  },
  {
    caller: "Priya", name: "Aditya Kulkarni", status: "Resume follow up", resume: null,
    dials: 1, ...buildCall({
      said: {
        currentCompany: ["Paystream.", "Paystream"],
        noticePeriod: ["Ninety days.", "90 days"],
        npNegotiable: ["Maybe, not sure.", "Not sure"],
        whySwitch: ["Company is slowing down.", "company slowing down"],
        whyThisOpportunity: ["Series B and growing.", "growth stage"],
        ctcFixed: ["40 fixed, nothing variable.", "40"],
        expectedCtc: ["50.", "50 LPA"],
        offers: ["No.", "No"],
        seenCompanyPage: ["Not yet, I will.", "No, asked to check"],
        currentLocation: ["Pune, but I'll move.", "Pune"],
        jobSearchStatus: ["Actively.", "Actively looking"],
      },
      extra: { [HYBRID]: ["Yes, I'll relocate.", "Yes, will relocate"], [LED]: ["Four people, two years.", "4, ~2 years"], [DESIGN]: ["Yes, our payment gateway.", "Yes, payment gateway"] },
      comms: "8",
    }),
    extraAnswers: { ctcVariable: "0", ctcEsops: "0" },
  },
  { caller: "Priya", name: "Farhan Sheikh", status: "To be called", resume: resume("Farhan Sheikh", "Lead Engineer, Cashwise (2020 - Present)"), dials: 0 },

  /* ---------------- Rakesh: fast, but writes what he assumes ---------------- */
  {
    caller: "Rakesh", name: "Deepak Verma", status: "Completed all info", resume: resume("Deepak Verma", "Senior Engineer, Moneyline (2017 - Present)"),
    dials: 1, ...buildCall({
      said: {
        currentCompany: ["Moneyline.", "Moneyline"],
        noticePeriod: ["It's ninety days, and it's not negotiable.", "90 days"],
        ctcFixed: ["30 fixed and 2 variable.", "30"],
        expectedCtc: ["I'm looking at 42.", "42 LPA"],
        currentLocation: ["Hyderabad.", "Hyderabad"],
      },
      typed: { noticePeriod: "30 days", npNegotiable: "Yes", expectedCtc: "36 LPA", whySwitch: "growth", whyThisOpportunity: "good company", offers: "No", seenCompanyPage: "Yes", jobSearchStatus: "Actively looking", currentLocation: "Bangalore" },
      comms: "8",
    }),
    extraAnswers: { ctcVariable: "2" },
  },
  {
    caller: "Rakesh", name: "Sneha Pillai", status: "Completed all info", resume: resume("Sneha Pillai", "Engineer II, Swiftpay (2019 - Present)"),
    dials: 2, ...buildCall({
      said: {
        currentCompany: ["Swiftpay.", "Swiftpay"],
        noticePeriod: ["Sixty days.", "60 days"],
        ctcFixed: ["28 fixed.", "28"],
        expectedCtc: ["Around 40.", "40 LPA"],
        offers: ["I have one offer at 38, deciding this week.", "One offer at 38"],
      },
      typed: { offers: "No", whySwitch: "better role", currentLocation: "Bangalore" },
      comms: "7",
    }),
  },
  {
    caller: "Rakesh", name: "Manish Gupta", status: "Completed all info", resume: resume("Manish Gupta", "Senior Engineer, Coinbridge (2018 - Present)"),
    dials: 1, ...buildCall({
      said: {
        currentCompany: ["Coinbridge.", "Coinbridge"],
        noticePeriod: ["Thirty days.", "30 days"],
        npNegotiable: ["No.", "No"],
        whySwitch: ["Want a bigger scope.", "bigger scope"],
        ctcFixed: ["34 fixed, 4 variable.", "34"],
        expectedCtc: ["45.", "45 LPA"],
        currentLocation: ["Bangalore.", "Bangalore"],
        jobSearchStatus: ["Passively, honestly.", "Passively looking"],
      },
      typed: { whyThisOpportunity: "liked JD", offers: "No", seenCompanyPage: "Yes", jobSearchStatus: "Actively looking" },
      comms: "8",
    }),
    extraAnswers: { ctcVariable: "4" },
  },
  { caller: "Rakesh", name: "Tanvi Joshi", status: "To be called", resume: resume("Tanvi Joshi", "Senior Engineer, Fintribe"), dials: 0 },

  /* ---------------- Ananya: behind on dials ---------------- */
  { caller: "Ananya", name: "Ishaan Chopra", status: "First follow up", resume: resume("Ishaan Chopra", "Lead Engineer, Paynest"), dials: 1, notes: "No answer" },
  { caller: "Ananya", name: "Harish Kumar", status: "Not interested", resume: resume("Harish Kumar", "Senior Engineer, Walletly"), dials: 1, connected: true, notes: "Joined elsewhere last week" },
  { caller: "Ananya", name: "Lakshmi Narayan", status: "To be called", resume: resume("Lakshmi Narayan", "Senior Engineer, Credora"), dials: 0 },
  { caller: "Ananya", name: "Varun Sethi", status: "To be called", resume: resume("Varun Sethi", "Engineering Lead, Paybright"), dials: 0 },
];
