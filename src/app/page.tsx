import Link from "next/link";
import Architecture from "@/components/Architecture";

const INSIGHTS = [
  ["4 tools", "per call: Airtable, platform, dashboard, WATI."],
  ["2×", "CTC and notice period typed twice: write-up, then structured fields."],
  ["5 / 8", "screens crossed a 30% hike. The caller does the maths mid-call."],
  ["3 / 8", "calls lost answers in transcription. AI must quote, not guess."],
  ["15 → 30", "days: one candidate's notice period changed between two recruiters. Nobody diffs it."],
  ["0", "autosave. Unsaved write-ups are lost and candidates get called back."],
];

const STEPS = [
  ["Prep", "JD + resume → snapshot, the gap worth asking, role questions."],
  ["Listen", "Phone on speaker. The IC sheet fills itself live."],
  ["Catch", "“Ask next” + a list of what you haven't covered."],
  ["Wrap up", "Fit score, flags, hike %, status, and the write-up ready to paste."],
];

const WHY = [
  ["Co-pilot, not a voice bot", "Keep the human on the call. Automate the admin around it."],
  ["Quote or nothing", "Every answer cites the transcript. Unmatched quotes are flagged."],
  ["Rules in code", "Hike %, CTC, statuses: deterministic. The model only judges fit."],
  ["Built from the SOP", "Same template, statuses and house style the team uses today."],
];

export default function Home() {
  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-12 sm:pt-24">
        <p className="label">AI recruiter · Weekday work trial</p>
        <h1 className="mt-3 max-w-4xl font-serif text-5xl leading-[1.05] sm:text-7xl">
          Every screen <em className="text-gold">written up</em> before you hang up.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted">
          A live co-pilot for recruiter phone screens: preps the call, fills the IC sheet as you talk, writes the summary.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/app" className="btn-primary px-6 py-3">Try the demo →</Link>
          <Link href="#architecture" className="btn-ghost px-6 py-3">System design</Link>
        </div>
        <p className="mt-3 text-xs text-muted">Open “Arjun Rathore” → ▶ Play demo call.</p>
      </section>

      <section id="insights" className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <p className="label">From 8 real screens in Part 1</p>
          <h2 className="mt-2 font-serif text-4xl">The call is easy. Everything around it isn&apos;t.</h2>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {INSIGHTS.map(([stat, text]) => (
              <div key={stat} className="rounded-2xl border border-line bg-paper p-5">
                <div className="font-serif text-4xl text-gold">{stat}</div>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-4 py-14">
        <p className="label">How it works</p>
        <div className="mt-6 grid gap-3 md:grid-cols-4">
          {STEPS.map(([t, b], i) => (
            <div key={t} className="card p-5">
              <div className="font-mono text-xs text-gold">0{i + 1}</div>
              <div className="mt-1 font-semibold">{t}</div>
              <p className="mt-1 text-sm text-muted">{b}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-4">
          {WHY.map(([t, b]) => (
            <div key={t} className="rounded-2xl bg-ink p-5 text-white">
              <div className="font-semibold">{t}</div>
              <p className="mt-1 text-sm text-white/70">{b}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="architecture" className="border-t border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <p className="label">System design</p>
          <h2 className="mt-2 font-serif text-4xl">Event-driven agents, one write to every system</h2>
          <div className="card mt-6 overflow-x-auto p-4">
            <div className="min-w-[860px]">
              <Architecture />
            </div>
          </div>
          <div className="mt-6 grid gap-3 text-sm md:grid-cols-3">
            <Auto t="Resume agent" b="Pulls the newest resume from email/WhatsApp, converts to PDF, attaches it." />
            <Auto t="Sync layer" b="Write-up + structured fields + Airtable status in one write. No double entry." />
            <Auto t="Follow-up agent" b="Runs the FU1 → FU2 → final cadence with WATI templates." />
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-gold-soft">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-12">
          <h2 className="font-serif text-4xl">See it on a screen.</h2>
          <div className="flex gap-3">
            <Link href="/app" className="btn-primary px-6 py-3">Open the app</Link>
            <Link href="/prd" className="btn-ghost px-6 py-3">PRD</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function Auto({ t, b }: { t: string; b: string }) {
  return (
    <div className="card p-5">
      <div className="font-semibold">{t}</div>
      <p className="mt-1 text-muted">{b}</p>
    </div>
  );
}
