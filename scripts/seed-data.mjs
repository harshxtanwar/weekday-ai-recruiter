// Synthetic Kestrel Pay data: the playable demo call and the email-a-resume flow. Real (de-identified) calls are in real-data.mjs.
// "Arjun Rathore" is a fully anonymised, altered profile used for the live demo.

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

export const RESUMES = {
  "arjun-rathore": `Arjun Rathore
Bangalore, India  |  arjun.rathore@example.com  |  +91 90000 00001  |  github.com/arjun-r

EDUCATION
B.Tech, Instrumentation Engineering, IIT  (2020 - 2024)  CGPA 8.4/10

EXPERIENCE
Software Engineer, Veritrust Technologies  (Jul 2024 - Present)
B2B fintech APIs for banks and NBFCs: KYC, verification
- Built and optimised end-to-end Python and Node.js APIs delivering fintech solutions for clients
- Automated a batch-processing pipeline: server connectivity, request handling, uploading processed files
- Designed backend REST APIs on AWS (Elasticsearch), MongoDB and PostgreSQL for fast retrieval
- Built web-scraping services with deep use of sessions and network protocols
Data Science Intern, Two-wheeler OEM  (May 2023 - Jul 2023)
- Deep-learning model for real-time weight-in-motion prediction on telematics data of 200+ vehicles
- Random Forest model with 83% classification accuracy
Mentorship Program, Big Tech company  (May 2022 - Jun 2022)
- Browser-based face recognition app using YOLOv5, TensorFlow.js and MongoDB

PROJECTS
- B+ Tree database engine in C++ with a SQL parser; 40% faster queries via indexing
- Real-time data classification API: Express.js, MongoDB, WebSockets, JWT, custom rule DSL, load tested

ACHIEVEMENTS
- LeetCode Knight (peak 1980, 850+ problems); Codeforces Specialist
- JEE Advanced top 2%; JEE Main 99.77 percentile

SKILLS
C++, Python, JavaScript, TypeScript, SQL, React, Node.js, Django, PostgreSQL, MongoDB, Elasticsearch, Docker, Git`,

  "vikram-nair": `Vikram Nair
Bangalore, India  |  vikram.nair@example.com  |  +91 90000 00002

SUMMARY
Lead engineer with 8 years in backend systems; last 3 years leading a payments-adjacent team in lending.

EXPERIENCE
Lead Software Engineer, Orbit Fintech  (Apr 2022 - Present)
- Lead a team of 5 engineers on the lending disbursal platform (Go, PostgreSQL, Kafka, AWS)
- Designed idempotent disbursal APIs handling 3k TPS; cut failed payouts by 38%
- Run on-call rotation and incident reviews; hired 3 engineers
Senior Software Engineer, Cartwheel Retail  (Jul 2019 - Mar 2022)
- Order management microservices in Java / Spring Boot; Redis caching; Kubernetes
Systems Engineer, Infosys  (Jun 2017 - Jun 2019)
- Java backend for a banking client

EDUCATION
B.E. Computer Science  (2013 - 2017)

SKILLS
Go, Java, PostgreSQL, Kafka, Redis, AWS, Kubernetes, system design, incident management`,

  "meera-iyer": `Meera Iyer
Bangalore, India  |  meera.iyer@example.com  |  +91 90000 00003

EXPERIENCE
Staff Engineer, Brightline Commerce  (Jan 2021 - Present)
- Tech lead for payments and checkout (Node.js / TypeScript, PostgreSQL, AWS); team of 6
- Owned the migration to an event-driven ledger on Kafka; 99.99% availability
Senior Engineer, Zenpay  (Jun 2018 - Dec 2020)
- UPI collections and reconciliation services in Java
Engineer, TCS  (Jul 2016 - May 2018)

EDUCATION
B.Tech Computer Science  (2012 - 2016)

SKILLS
TypeScript, Node.js, Java, PostgreSQL, Kafka, AWS, payments, ledgers`,

  "sana-qureshi": `Sana Qureshi
Pune, India  |  sana.qureshi@example.com  |  +91 90000 00005

EXPERIENCE
Engineering Manager, Halcyon Health  (Mar 2020 - Present)
- Manage 12 engineers across two pods; Java, AWS
Senior Engineer, Persistent Systems  (Jul 2014 - Feb 2020)

EDUCATION
B.E. Information Technology  (2010 - 2014)`,

  "rohan-kapoor": `Rohan Kapoor
Gurgaon, India  |  rohan.kapoor@example.com  |  +91 90000 00004

EXPERIENCE
Senior Software Engineer, Quanta Logistics  (Aug 2021 - Present)
- Owner of the shipment tracking platform: Node.js, PostgreSQL, SQS, AWS Lambda; 2k events/sec
- Tech lead for a squad of 3; drove the move from polling to event-driven updates
Software Engineer, Paywise  (Jun 2018 - Jul 2021)
- Merchant payouts service in Java; built retry and idempotency layer for bank callbacks

EDUCATION
B.Tech Computer Science  (2014 - 2018)

SKILLS
Node.js, TypeScript, Java, PostgreSQL, SQS, AWS, event-driven systems`,
};

const ans = (value, evidence = null, source = "call") => ({ value, evidence, source });

export const CANDIDATES = [
  { caller: "Harshwardhan", slug: "arjun-rathore", name: "Arjun Rathore", email: "arjun.rathore@example.com", phone: "+91 90000 00001", resume: true, status: "To be called" },
  { caller: "Harshwardhan", slug: "vikram-nair", name: "Vikram Nair", email: "vikram.nair@example.com", phone: "+91 90000 00002", resume: true, status: "To be called" },
  {
    caller: "Harshwardhan",
    slug: "meera-iyer",
    name: "Meera Iyer",
    email: "meera.iyer@example.com",
    phone: "+91 90000 00003",
    resume: true,
    status: "Completed all info",
    prior_ic: `28-11-26 - Yamini - Zenpay\n2) Notice Period? 60 days\n7) CTC - 48 LPA Fixed + 6 LPA Var\n8) Expected - 60 LPA`,
    answers: {
      currentCompany: ans("Brightline Commerce (Staff Engineer)"),
      noticePeriod: ans("60 days"),
      npNegotiable: ans("Yes"),
      npNegotiableTo: ans("30 days"),
      whySwitch: ans("wants a payments-infra product company"),
      whyThisOpportunity: ans("payouts/reconciliation domain, chance to lead a pod"),
      ctcFixed: ans("52"),
      ctcVariable: ans("6"),
      ctcEsops: ans("8"),
      expectedCtc: ans("62-65 LPA"),
      offers: ans("No, two processes in final rounds"),
      seenCompanyPage: ans("Yes"),
      commsRating: ans("9", null, "recruiter"),
      currentLocation: ans("Bangalore"),
      locationNote: ans("No hesitation"),
      jobSearchStatus: ans("Actively looking"),
      extra: {
        "Okay with hybrid (3 days/week) from HSR, Bangalore?": ans("Yes"),
        "How many engineers have you directly led, and for how long?": ans("6 engineers, ~3 years"),
        "Have you owned system design for a high-throughput payments/fintech system?": ans("Yes, event-driven ledger"),
      },
    },
    summary: {
      fitScore: 84,
      fitRationale: "9 years backend, 3 leading a 6-person payments team. Strong match; expectation above band.",
      greenFlags: ["Led a payments pod of 6 for ~3 years", "Owned Kafka ledger migration", "Notice negotiable to 30 days"],
      redFlags: ["Expects 62-65 LPA, above 45-60 band", "Two processes in final rounds", "Expectation up vs 28-11 IC (60 → 62-65)"],
      nextStep: "Send to the Kestrel Pay AM today; flag comp and competing finals.",
      suggestedStatus: "Completed all info",
      stillMissing: [],
    },
    events: [["call_started", "Call started"], ["call_ended", "Call ended · 5m 40s"], ["status", "To be called → Completed all info"]],
  },
  {
    caller: "Harshwardhan",
    slug: "rohan-kapoor",
    name: "Rohan Kapoor",
    email: "rohan.kapoor@example.com",
    phone: "+91 90000 00004",
    resume: false, // arrives by email in the demo
    status: "Resume follow up",
    caller_notes: "Info collected, asked to email resume by EOD",
    answers: {
      currentCompany: ans("Quanta Logistics (Senior Engineer)"),
      noticePeriod: ans("90 days"),
      npNegotiable: ans("Yes"),
      npNegotiableTo: ans("60 days"),
      whySwitch: ans("wants to get back to payments"),
      whyThisOpportunity: ans("payments infra, worked on payouts at Paywise"),
      ctcFixed: ans("32"),
      ctcVariable: ans("3"),
      ctcEsops: ans("0"),
      expectedCtc: ans("46 LPA"),
      hikeReason: ans("relocation to Bangalore + lead scope"),
      offers: ans("No"),
      seenCompanyPage: ans("Yes"),
      commsRating: ans("8", null, "recruiter"),
      currentLocation: ans("Gurgaon"),
      locationNote: ans("Asked if remote is possible before agreeing to relocate"),
      jobSearchStatus: ans("Actively looking"),
      extra: {
        "Okay with hybrid (3 days/week) from HSR, Bangalore?": ans("Yes, will relocate"),
        "How many engineers have you directly led, and for how long?": ans("Squad of 3, ~2 years"),
        "Have you owned system design for a high-throughput payments/fintech system?": ans("Payouts retry/idempotency layer at Paywise"),
      },
    },
    events: [["call_started", "Call started"], ["call_ended", "Call ended · 6m 05s"], ["status", "To be called → Resume follow up"]],
  },
  {
    caller: "Harshwardhan",
    slug: "sana-qureshi",
    name: "Sana Qureshi",
    email: "sana.qureshi@example.com",
    phone: "+91 90000 00005",
    resume: true,
    status: "First follow up",
    caller_notes: "No answer ×3",
    events: [["call_started", "Call started · no answer"], ["call_started", "Call started · no answer"], ["call_started", "Call started · no answer"], ["status", "To be called → First follow up"]],
  },
];
