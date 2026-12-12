import Link from "next/link";
import Architecture from "@/components/Architecture";

const INSIGHTS = [
  {
    stat: "4 tabs",
    title: "for every single call",
    body: "Airtable for the queue, the platform for the email trail and resume, the dashboard as source of truth, WATI for WhatsApp. Plus the phone. Nothing talks to anything else, and admin mode is behind tapping an invisible corner five times.",
  },
  {
    stat: "2×",
    title: "the same data gets typed",
    body: "Notice period, CTC, expectations and job status are typed once as free text in the IC write-up, then again into the structured blocks. A dashboard → platform sync lag means the two can disagree.",
  },
  {
    stat: "5 of 8",
    title: "screens crossed a 30% hike",
    body: "93%, 59%, 43%, 33%, 30-40%. Each needs a reason, and the caller does the maths mid-call. Two of the 'reasons' recorded were just 'market standard' and 'negotiable'.",
  },
  {
    stat: "3 of 8",
    title: "calls lost key answers in transcription",
    body: "A notetaker dropped one call entirely, cut another in half, and misheard a city as 'working remotely'. Any AI here must quote its evidence, not guess.",
  },
  {
    stat: "2 weeks",
    title: "and the answers changed",
    body: "One candidate's notice period went 15 → 30 days and CTC 36 → 50 LPA between two recruiters' calls. Another's call said 38 reports, the resume said 12. Nobody diffs this today.",
  },
  {
    stat: "1 line",
    title: "decides the fit, buried in free text",
    body: "'I want management, not a technical role' for a Technical PM opening. 'Bangalore only' for a Chennai in-office role. These are filters the account manager needs on top, not in Q15.",
  },
];

const STEPS = [
  { n: "01", title: "Prep before you dial", body: "Reads the JD and the resume (PDF or text). Writes a 3-second snapshot, the one gap worth asking about (seniority, a 9-month break, a resume that disagrees with itself), role questions and an opener." },
  { n: "02", title: "Listen live", body: "Phone on speaker, the browser transcribes. Every 20 seconds the IC sheet fills itself in the team's minimal style, and an 'Ask next' card tells you what you haven't covered." },
  { n: "03", title: "Evidence or nothing", body: "Every answer carries the verbatim quote it came from. No quote, no answer. A quote that isn't in the transcript gets flagged amber. Anything you type by hand is never overwritten." },
  { n: "04", title: "Wrap up in one click", body: "Fit score against the JD, green and red flags, hike %, changes vs the previous IC, the next step and the right status under the SOP. The write-up is in the exact dashboard format: copy, paste, done." },
];

const INNOVATION = [
  ["A co-pilot, not a voice bot", "On today's calls, candidates asked questions back: how big is the company, where exactly is the office, is hybrid fixed? A human answers those and builds trust. The slow part was the tab-switching and the write-up, not the talking. Keep the human on the call; automate everything around it."],
  ["Grounded extraction", "The model must cite a quote for every field. The quote is checked against the transcript in code. That's the answer to 'what about made-up answers?'"],
  ["Rules in code, judgement in the model", "Hike %, CTC = fixed + variable, which statuses are allowed: deterministic. The LLM only does what needs judgement: fit, flags, phrasing."],
  ["Built from the SOP, not a blank page", "The template, the statuses, the 'don't drop on a location refusal, check with the AM' rule and the house style all come from a day of doing the job."],
];

export default function Home() {
  return (
    <div>
      {/* hero */}
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-12 sm:pt-24">
        <p className="label">Founder&apos;s office work trial · Part 2</p>
        <h1 className="mt-3 max-w-4xl font-serif text-5xl leading-[1.05] sm:text-7xl">
          Every screen, <em className="text-gold">written up</em> before you hang up.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
          Screenpilot is an AI co-pilot for Weekday&apos;s recruiter phone screening team. It preps the call from the JD and
          resume, fills the 15-question IC sheet live from the conversation, catches what you forgot to ask, and hands you
          the dashboard write-up in the team&apos;s exact format.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/app" className="btn-primary px-6 py-3">Try the live demo →</Link>
          <Link href="#architecture" className="btn-ghost px-6 py-3">See the system design</Link>
        </div>
        <p className="mt-4 text-xs text-muted">Demo tip: open “Arjun Rathore” in the queue and press ▶ Play demo call.</p>
      </section>

      {/* insights */}
      <section id="insights" className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="label">Part 1: what I saw doing the job</p>
          <h2 className="mt-2 max-w-3xl font-serif text-4xl">
            I spent the first half of the day as a caller: 8 screens across 5 clients. The problem isn&apos;t the call. It&apos;s everything around it.
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INSIGHTS.map((i) => (
              <div key={i.title} className="rounded-2xl border border-line bg-paper p-5">
                <div className="font-serif text-4xl text-gold">{i.stat}</div>
                <div className="mt-1 font-semibold">{i.title}</div>
                <p className="mt-2 text-sm leading-relaxed text-muted">{i.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* how it works */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-16">
        <p className="label">How it works</p>
        <h2 className="mt-2 font-serif text-4xl">One tab. Four moments.</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="card p-5">
              <div className="font-mono text-xs text-gold">{s.n}</div>
              <div className="mt-2 font-semibold">{s.title}</div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* innovation */}
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/50">Why it&apos;s built this way</p>
          <h2 className="mt-2 font-serif text-4xl">Four decisions that matter more than the model</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {INNOVATION.map(([t, b]) => (
              <div key={t} className="border-l border-white/20 pl-5">
                <div className="font-semibold">{t}</div>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* architecture */}
      <section id="architecture" className="mx-auto max-w-6xl px-4 py-16">
        <p className="label">System design</p>
        <h2 className="mt-2 max-w-3xl font-serif text-4xl">From “candidate replied” to “profile sent”, with one write to every system</h2>
        <p className="mt-3 max-w-3xl text-muted">
          v1 (gold) is the recruiter co-pilot. The backend is designed as event-driven agents so the rest of the
          RPS workflow (resumes, follow-ups, syncing) plugs in without changing how callers work.
        </p>
        <div className="card mt-8 overflow-x-auto p-4">
          <div className="min-w-[860px]">
            <Architecture />
          </div>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <Auto title="Resume agent" when="a candidate replies on email or WhatsApp" does="finds the newest resume across both channels, converts Word to PDF, replaces the dashboard copy only if it's newer, marks 'resume updated'. Kills the manual download/upload step and the EOD resume sweep." />
          <Auto title="Sync layer" when="an IC is completed" does="writes the write-up and the structured fields (CTC, notice, job status, location) in one transaction, sets the Airtable status, logs caller notes. No double entry, no lost unsaved changes, no dashboard/platform mismatch." />
          <Auto title="Follow-up agent" when="three calls go unanswered, or a resume is missing at EOD" does="moves the status along the FU1 → FU2 → final → unresponsive cadence and sends the matching WATI template, inside WhatsApp's 24-hour window where it can." />
        </div>
      </section>

      {/* cta */}
      <section className="border-t border-line bg-gold-soft">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-14">
          <div>
            <h2 className="font-serif text-4xl">See it on a real screen.</h2>
            <p className="mt-2 text-muted">Dummy candidates, real flow. Or read the one-page PRD.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/app" className="btn-primary px-6 py-3">Open the app</Link>
            <Link href="/prd" className="btn-ghost px-6 py-3">Read the PRD</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function Auto({ title, when, does }: { title: string; when: string; does: string }) {
  return (
    <div className="card p-5 text-sm">
      <div className="font-semibold">{title}</div>
      <p className="mt-2 leading-relaxed text-muted"><span className="text-ink">When</span> {when}, <span className="text-ink">it</span> {does}</p>
    </div>
  );
}
