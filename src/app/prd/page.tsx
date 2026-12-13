import Link from "next/link";

export const metadata = { title: "Screenpilot · One-page PRD" };

const H = ({ children }: { children: React.ReactNode }) => (
  <h2 className="mb-1.5 text-[13px] font-semibold uppercase tracking-wide text-gold">{children}</h2>
);

/** The one-page PRD the brief asks for. Prints on one A4 page. */
export default function Prd() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10 text-[14px] leading-relaxed print:max-w-none print:px-0 print:py-0 print:text-[11.5px]">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="label">One-page PRD · Weekday founder&apos;s office work trial</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Screenpilot: AI co-pilot for recruiter phone screens</h1>
          <p className="mt-1 text-muted">Harshwardhan Tanwar · 13 Dec 2026 · <a className="underline" href="https://weekday-ai-recruiter.vercel.app">weekday-ai-recruiter.vercel.app</a></p>
        </div>
        <div className="flex gap-2 print:hidden">
          <Link href="/app" className="btn-primary">Try the demo</Link>
          <Link href="/doc" className="btn-ghost">Full design doc</Link>
        </div>
      </div>

      <div className="mt-5 grid gap-x-8 gap-y-5 md:grid-cols-2 print:grid-cols-2">
        <section>
          <H>User</H>
          <p><b>Primary:</b> the RPS caller, who phones 40 “interested” candidates a day and writes the IC for each.</p>
          <p><b>Secondary:</b> the admin/team lead (are callers on target, is their data true) and the account manager (is this candidate worth sending to the client).</p>
        </section>

        <section>
          <H>Problem</H>
          <ul className="list-disc space-y-0.5 pl-4">
            <li>A 7-min call costs ~15 min of a caller&apos;s day: 4 tools open, answers typed twice, resumes chased by hand.</li>
            <li>Nobody checks written answers against the call, so bad data reaches clients.</li>
            <li>Result: 40 candidates per caller a day, inconsistent write-ups.</li>
          </ul>
        </section>

        <section className="md:col-span-2 print:col-span-2">
          <H>Flow</H>
          <ol className="grid gap-2 sm:grid-cols-5 print:grid-cols-5">
            {[
              ["Interested", "Resume agent attaches the latest resume from replies"],
              ["Before the call", "AI writes a call script from JD + resume: 15 IC Qs, client Qs, career gaps with dates"],
              ["During", "Caller talks; browser records and transcribes; no AI"],
              ["After", "AI fills the IC sheet with quotes from the call, then a summary: fit, flags, next step, status"],
              ["Review", "Caller checks; AM reads the summary; admin QA-checks any call"],
            ].map(([t, d], i) => (
              <li key={t} className="rounded-lg border border-line p-2.5">
                <div className="font-semibold"><span className="mr-1 font-mono text-xs text-gold">{i + 1}</span>{t}</div>
                <div className="mt-0.5 text-[12.5px] text-neutral-600 print:text-[10.5px]">{d}</div>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <H>In version 1 (built, live)</H>
          <ul className="list-disc space-y-0.5 pl-4">
            <li>JD + resume in (PDF or text); resumes by email via the resume agent</li>
            <li>Personalised questions: IC, role-specific, a dated gap/oddity probe</li>
            <li>Live call assist: script with “Say next”, recording, transcript</li>
            <li>Structured summary vs JD: IC answers with quotes, fit score, green/red flags, next step, SOP status</li>
            <li>Recruiter queue by status; admin view per caller; AI cost metered per candidate</li>
          </ul>
        </section>

        <section>
          <H>Out of version 1</H>
          <ul className="list-disc space-y-0.5 pl-4">
            <li>AI voice calling the candidate (a human handles questions back better)</li>
            <li>Exotel integration and Hinglish speech-to-text</li>
            <li>Writing to Weekday&apos;s dashboard and Airtable</li>
            <li>Login and roles; follow-up agent on WhatsApp</li>
          </ul>
          <p className="mt-2"><b>Why a co-pilot:</b> the slow part is the admin around the call, not the talking.</p>
        </section>

        <section className="md:col-span-2 print:col-span-2">
          <H>Success metrics (2-caller pilot)</H>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 print:grid-cols-5">
            {[
              ["40 → 55", "candidates per caller a day"],
              ["< 60 s", "hang-up to status set"],
              ["≥ 90%", "answers that match the call"],
              ["≥ 80%", "conversion (all info ÷ assigned)"],
              ["≤ ₹6", "AI cost per candidate (₹5.2 measured)"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-lg bg-paper p-2.5">
                <div className="text-xl font-semibold">{v}</div>
                <div className="text-[12px] text-muted print:text-[10px]">{l}</div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <H>Next 2 weeks</H>
          <ol className="list-decimal space-y-0.5 pl-4">
            <li>Exotel recordings → server-side Hinglish speech-to-text</li>
            <li>One sync write to the dashboard and Airtable</li>
            <li>WhatsApp agent: call slots and resume chasing</li>
            <li>Eval set from audited calls; retest cheaper models</li>
          </ol>
        </section>

        <section>
          <H>Top risks and guardrails</H>
          <ul className="list-disc space-y-0.5 pl-4">
            <li><b>Made-up answers:</b> every answer needs a quote; code checks it; caller edits win</li>
            <li><b>Bias:</b> fit scored only on the JD&apos;s must-haves; comms rating stays human</li>
            <li><b>Cost per call:</b> 3 AI calls per candidate, all metered; ~₹5 vs ~₹21 of caller time</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
