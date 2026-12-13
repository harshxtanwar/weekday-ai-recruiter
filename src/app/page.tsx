import Link from "next/link";
import Architecture from "@/components/Architecture";

const STATS = [
  ["4", "tools open for every call"],
  ["2×", "CTC and notice period typed twice"],
  ["5 of 8", "screens crossed a 30% hike"],
  ["3 of 8", "calls lost answers in transcription"],
];

const FEATURES = [
  ["Call script", "Generated from the JD and resume: the 15 IC questions, client questions and one gap question, in order."],
  ["IC sheet after the call", "The call is transcribed in the browser. When it ends, one AI pass fills every answer with the quote it came from; the caller checks it."],
  ["Missed questions", "Shows the next question to ask and lists anything not covered before the call ends."],
  ["Summary", "Fit score against the JD, flags, hike %, SOP status, and the write-up in the dashboard template."],
  ["Resume by email", "An emailed resume is matched to the candidate by address and attached; the status updates."],
  ["Admin QA", "Checks what each caller wrote against what the candidate said. Flags who cuts corners."],
];

export default function Home() {
  return (
    <div>
      {/* hero */}
      <section className="relative overflow-hidden">
        <div className="bg-grid pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-4 pt-20 pb-16 text-center sm:pt-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs text-muted shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> AI recruiter · built for Weekday&apos;s RPS team
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-5xl font-semibold leading-[1.05] tracking-[-0.04em] sm:text-6xl">
            AI co-pilot for{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">recruiter phone screens</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
            Writes the call script from the JD and resume, fills the IC sheet from the live call, and writes the summary and status.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/app" className="btn-primary px-5 py-2.5">Try the demo</Link>
            <Link href="/doc" className="btn-ghost px-5 py-2.5">How it&apos;s built</Link>
          </div>
          <ProductPreview />
        </div>
      </section>

      {/* stats */}
      <section className="border-y border-line bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <p className="text-center text-sm text-muted">Observed in 8 live screens during the work trial (Part 1)</p>
          <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-4">
            {STATS.map(([n, t]) => (
              <div key={t} className="bg-white p-6">
                <div className="text-3xl font-semibold tracking-tight">{n}</div>
                <div className="mt-1 text-sm text-muted">{t}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* features */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <p className="label">Features</p>
        <h2 className="mt-2 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">What it does</h2>
        <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([t, b]) => (
            <div key={t} className="bg-white p-6">
              <div className="font-medium">{t}</div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{b}</p>
            </div>
          ))}
        </div>
      </section>

      {/* why */}
      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 md:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-indigo-300">Design choice</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Why assist the caller instead of an AI voice call</h2>
          </div>
          <div className="space-y-5 text-[15px] text-white/70">
            <p>Candidates asked questions back on every call. A human builds that trust. The slow part was the admin around the call.</p>
            <p><span className="text-white">Quote or nothing:</span> every AI answer cites the transcript, and code checks it.</p>
            <p><span className="text-white">Rules in code:</span> hike %, CTC and the status rules are exact code, not guessed by the model.</p>
          </div>
        </div>
      </section>

      {/* architecture */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <p className="label">Target architecture</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Production design</h2>
        <div className="card mt-8 overflow-x-auto p-4">
          <div className="min-w-[860px]"><Architecture /></div>
        </div>
        <Link href="/doc" className="mt-4 inline-block text-sm font-medium text-gold hover:underline">Full system design →</Link>
      </section>

      <section className="border-t border-line bg-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-14">
          <h2 className="text-2xl font-semibold tracking-tight">Demo and docs</h2>
          <div className="flex gap-3">
            <Link href="/app" className="btn-primary px-5 py-2.5">Open the app</Link>
            <Link href="/doc" className="btn-ghost px-5 py-2.5">PRD &amp; design</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function ProductPreview() {
  const rows: [string, string, boolean][] = [
    ["Current company", "Veritrust Technologies", true],
    ["Notice period", "60 days · negotiable to 45", true],
    ["CTC", "22 fixed + 2 variable", true],
    ["Expected", "40 LPA", true],
    ["Offers in hand", "Not asked yet", false],
  ];
  return (
    <div className="mx-auto mt-14 max-w-4xl rounded-2xl border border-line bg-white p-2 text-left shadow-[0_20px_60px_-20px_rgba(79,70,229,0.25)]">
      <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
        <span className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
        <span className="h-2.5 w-2.5 rounded-full bg-neutral-200" />
        <span className="ml-3 text-xs text-muted">Arjun Rathore · Tech Lead - Backend</span>
        <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-red-600"><span className="rec-dot h-1.5 w-1.5 rounded-full bg-red-600" /> Live</span>
      </div>
      <div className="grid gap-4 p-4 md:grid-cols-2">
        <div className="space-y-2 font-mono text-[12px] leading-relaxed text-muted">
          <p><b className="text-ink">Recruiter:</b> And your notice period?</p>
          <p><b className="text-ink">Candidate:</b> 60 days officially. I can try to get it down to 45.</p>
          <p><b className="text-ink">Recruiter:</b> Current CTC, fixed and variable?</p>
          <p><b className="text-ink">Candidate:</b> 22 fixed and 2 variable. No ESOPs.</p>
          <div className="mt-3 rounded-lg bg-ink px-3 py-2 font-sans text-xs text-white">Say next: “Any offers in hand?”</div>
        </div>
        <ul className="divide-y divide-line rounded-lg border border-line text-sm">
          {rows.map(([k, v, ok]) => (
            <li key={k} className="flex items-center gap-2.5 px-3 py-2">
              <span className={`h-1.5 w-1.5 rounded-full ${ok ? "bg-emerald-500" : "bg-rose-500"}`} />
              <span className="w-32 shrink-0 text-xs text-muted">{k}</span>
              <span className={ok ? "font-medium" : "text-muted"}>{v}</span>
              {k === "Expected" && <span className="chip ml-auto bg-rose-50 text-rose-700 ring-rose-200">Hike 67%</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
