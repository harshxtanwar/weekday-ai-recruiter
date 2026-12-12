// Dummy data only. No real candidate data (per the work-trial rules).
// "Arjun Rathore" is a fully anonymised, lightly altered profile used for the live demo.

export const JOB = {
  company: "Kestrel Pay",
  role: "Tech Lead - Backend",
  location: "Bangalore (HSR Layout), hybrid 3 days/week",
  jd: `Kestrel Pay (Series B, payments infrastructure for Indian SMBs) is hiring a Tech Lead - Backend.

What you'll do
- Lead a pod of 4-6 backend engineers building our payouts and reconciliation platform
- Own system design for high-throughput, idempotent payment APIs (10k+ TPS at peak)
- Drive code reviews, on-call hygiene, incident reviews and hiring for your pod
- Partner with product and compliance on RBI-driven changes

Must have
- 6+ years of backend engineering, 2+ years leading engineers (formally or as a tech lead)
- Strong in one of Node.js/TypeScript, Go or Java; PostgreSQL; AWS
- Designed and run distributed systems in production (queues, retries, idempotency, observability)
- Fintech or payments experience

Nice to have
- Kafka, Redis, Kubernetes
- Experience scaling a team from 3 to 8 engineers

Location: HSR Layout, Bangalore. Hybrid, 3 days a week in office.
Budget: 45-60 LPA fixed + ESOPs.`,
  extra_questions: [
    "Okay with hybrid (3 days/week) from HSR, Bangalore?",
    "How many engineers have you directly led, and for how long?",
    "Have you owned system design for a high-throughput payments/fintech system?",
  ],
};

export const ARJUN_RESUME = `ARJUN RATHORE
Bangalore, India | arjun.rathore@example.com | github.com/arjun-r (dummy)

EDUCATION
B.Tech, Instrumentation Engineering, IIT (2020-2024), CGPA 8.4/10

EXPERIENCE
Software Engineer, Veritrust Technologies (B2B fintech APIs: KYC, verification) - Jul 2024 to Present
- Built and optimised end-to-end Python and Node.js APIs for fintech clients (banks, NBFCs)
- Automated a batch-processing pipeline: server connectivity, request handling, uploading processed files
- Designed backend REST APIs on AWS (Elasticsearch), MongoDB and PostgreSQL
- Built web-scraping services with deep use of sessions and network protocols

Data Science Intern, Two-wheeler OEM - May 2023 to Jul 2023
- Deep-learning model for real-time weight-in-motion prediction on telematics time-series data (200+ vehicles)
- Random Forest model: 83% classification accuracy

Mentorship Program, Big Tech company - May 2022 to Jun 2022
- Browser-based face recognition app (YOLOv5, TensorFlow.js, MongoDB)

PROJECTS
- B+ Tree database engine in C++ with SQL parser; 40% faster queries
- Real-time data classification API (Express.js, MongoDB, WebSockets, JWT), custom rule DSL, load tested

ACHIEVEMENTS
- LeetCode Knight (peak 1980, 850+ problems); Codeforces Specialist
- JEE Advanced top 2%; JEE Main 99.77 percentile

SKILLS
C++, Python, JavaScript/TypeScript, SQL, React, Node.js, Django, PostgreSQL, MongoDB, Elasticsearch, Docker, Git`;

export const VIKRAM_RESUME = `VIKRAM NAIR - Lead Software Engineer
Bangalore | 8 years

Orbit Fintech - Lead Engineer (Apr 2022 - Present)
- Lead a team of 5 engineers on the lending disbursal platform (Go, PostgreSQL, Kafka, AWS)
- Designed idempotent disbursal APIs handling 3k TPS; cut failed payouts by 38%
- Run on-call rotation and incident reviews; hired 3 engineers

Cartwheel Retail - Senior Software Engineer (Jul 2019 - Mar 2022)
- Order management microservices in Java/Spring Boot; Redis caching; Kubernetes

Infosys - Systems Engineer (Jun 2017 - Jun 2019)
- Java backend for a banking client

B.E. Computer Science, 2017`;

export const MEERA_RESUME = `MEERA IYER - Staff Engineer
Bangalore | 9 years

Brightline Commerce - Staff Engineer (2021 - Present)
- Tech lead for payments & checkout (Node.js/TypeScript, PostgreSQL, AWS); team of 6
- Owned the migration to an event-driven ledger (Kafka); 99.99% availability
Zenpay - Senior Engineer (2018 - 2021) - UPI collections, reconciliation (Java)
TCS - Engineer (2016 - 2018)`;

export const SANA_RESUME = `SANA QURESHI - Engineering Manager
Pune | 11 years
Halcyon Health - Engineering Manager (2020 - Present), team of 12, Java/AWS
Persistent Systems - Senior Engineer (2014 - 2020)`;

const ans = (value, evidence = null, source = "call") => ({ value, evidence, source });

export const CANDIDATES = [
  {
    name: "Arjun Rathore",
    phone: "+91 90000 00001",
    resume_text: ARJUN_RESUME,
    resume_shared: true,
    status: "To be called",
  },
  {
    name: "Vikram Nair",
    phone: "+91 90000 00002",
    resume_text: VIKRAM_RESUME,
    resume_shared: true,
    status: "To be called",
  },
  {
    name: "Meera Iyer",
    phone: "+91 90000 00003",
    resume_text: MEERA_RESUME,
    resume_shared: true,
    status: "Completed all info",
    prior_ic: `28-11-26 - Yamini - Zenpay\n2) Notice Period? 60 days\n7) CTC - 48 LPA Fixed + 6 LPA Var\n8) Expected - 60 LPA`,
    answers: {
      currentCompany: ans("Brightline Commerce (Staff Engineer)"),
      noticePeriod: ans("60 days"),
      npNegotiable: ans("Yes"),
      npNegotiableTo: ans("30 days"),
      whySwitch: ans("wants a payments-infra product company, Brightline's roadmap moving away from payments"),
      whyThisOpportunity: ans("payouts/reconciliation domain, chance to lead a pod"),
      ctcFixed: ans("52"),
      ctcVariable: ans("6"),
      ctcEsops: ans("8"),
      expectedCtc: ans("62-65 LPA"),
      offers: ans("No, two processes in final rounds"),
      seenCompanyPage: ans("Yes"),
      commsRating: ans("9", null, "recruiter"),
      currentLocation: ans("Bangalore"),
      locationNote: ans("No hesitation, lives in Koramangala"),
      jobSearchStatus: ans("Actively looking"),
      extra: {
        "Okay with hybrid (3 days/week) from HSR, Bangalore?": ans("Yes"),
        "How many engineers have you directly led, and for how long?": ans("6 engineers, ~3 years"),
        "Have you owned system design for a high-throughput payments/fintech system?": ans("Yes, event-driven ledger at Brightline"),
      },
    },
    summary: {
      fitScore: 84,
      fitRationale: "9 years backend with 3 years leading a payments team of 6; owned an event-driven ledger migration. Strong match on payments, Node/Postgres/AWS and leadership. Expectation is at the top of the band.",
      greenFlags: ["Led a 6-person payments pod for ~3 years", "Owned ledger migration on Kafka (99.99% availability)", "Notice negotiable to 30 days"],
      redFlags: ["Expected 62-65 LPA is above the 45-60 LPA band", "Two processes in final rounds: move fast", "Notice period changed vs 28-11 IC (60 days then too, expectation up from 60 to 62-65)"],
      nextStep: "Share with the Kestrel Pay account manager today; flag compensation above band and competing final rounds.",
      suggestedStatus: "Completed all info",
      stillMissing: [],
    },
  },
  {
    name: "Rohan Kapoor",
    phone: "+91 90000 00004",
    resume_text: null,
    resume_shared: false,
    status: "Resume follow up",
    caller_notes: "12-12 info collected, asked to share resume by EOD",
    answers: {
      currentCompany: ans("Quanta Logistics (Senior Engineer)"),
      noticePeriod: ans("90 days"),
      npNegotiable: ans("Not sure"),
      ctcFixed: ans("32"),
      ctcVariable: ans("3"),
      expectedCtc: ans("48 LPA"),
      hikeReason: ans("market standard"),
      offers: ans("No"),
      currentLocation: ans("Gurgaon"),
      locationNote: ans("Asked if remote is possible before agreeing to relocate"),
      jobSearchStatus: ans("Passively looking"),
    },
  },
  {
    name: "Sana Qureshi",
    phone: "+91 90000 00005",
    resume_text: SANA_RESUME,
    resume_shared: true,
    status: "First follow up",
    caller_notes: "12-12 DNP x3",
  },
];
