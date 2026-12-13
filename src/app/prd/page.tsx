import Link from "next/link";

export const metadata = { title: "PRD · Screenpilot" };

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-10 border-b border-line pb-2 font-semibold tracking-[-0.03em] text-2xl">{children}</h2>;
}

export default function PRD() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 text-[15px] leading-relaxed">
      <p className="label">One-page PRD · v1</p>
      <h1 className="mt-2 font-semibold tracking-[-0.03em] text-5xl">Screenpilot: AI co-pilot for recruiter phone screens</h1>
      <p className="mt-3 text-muted">Harshwardhan Tanwar · Weekday founder&apos;s office work trial · Dec 2026</p>

      <H>User</H>
      <p>
        A Weekday RPS caller (POC) working an Airtable queue of 40-50 candidates a day who replied “interested” to an
        outbound campaign. Secondary user: the account manager (AM) who reads the write-up and decides whether to send the profile.
      </p>

      <H>Problem</H>
      <p>
        The call takes 3-5 minutes. Everything around it takes longer: four tools per candidate, the IC template copied by
        hand, answers typed while talking, compensation and notice period typed twice, hike % worked out in your head,
        resumes downloaded and re-uploaded, and statuses set by hand. The output is inconsistent (“negotiable” recorded as a
        hike reason) and key context is lost (a candidate who only wants management roles, a resume that disagrees with the call).
      </p>

      <H>Flow (v1)</H>
      <ol className="list-decimal space-y-1.5 pl-5">
        <li><b>Queue:</b> candidates grouped by status, with IC completeness, resume status and fit score.</li>
        <li><b>Prep:</b> JD + resume (PDF or text) → snapshot, one gap/oddity question, 2-4 role questions, opener.</li>
        <li><b>Live call:</b> browser speech-to-text with the phone on speaker (or paste a transcript). Every 20s the IC sheet fills itself; an “Ask next” card and a missing-question list keep the caller on script.</li>
        <li><b>Wrap-up:</b> fit score, green/red flags, hike %, diffs vs a previous IC, next step and SOP-correct status suggestion; the write-up in the exact dashboard format with one-click copy.</li>
      </ol>

      <H>In v1 / out of v1</H>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <div className="label mb-1">In</div>
          <ul className="list-disc space-y-1 pl-5">
            <li>JD + resume intake, prep pack</li>
            <li>Live call assist (browser mic) + paste-a-transcript</li>
            <li>Evidence-grounded IC extraction, human edits win</li>
            <li>Summary, fit score, flags, status suggestion</li>
            <li>Queue with statuses; Postgres persistence</li>
          </ul>
        </div>
        <div>
          <div className="label mb-1">Out (on purpose)</div>
          <ul className="list-disc space-y-1 pl-5">
            <li>AI voice agent calling candidates</li>
            <li>Exotel recording + server-side Hindi/English STT</li>
            <li>Writing to the real dashboard / Airtable / WATI</li>
            <li>Auth, multi-tenant, AM view</li>
            <li>Real candidate data (dummy only)</li>
          </ul>
        </div>
      </div>

      <H>Why a co-pilot and not an AI voice screen</H>
      <p>
        On today&apos;s calls candidates asked questions back (company size, exact office, is hybrid fixed) and some answers only
        surfaced through follow-ups (“formally none, I mentored two interns”). The human builds trust and probes; the time
        sink is the admin. A co-pilot ships into today&apos;s workflow with no change in what candidates experience, and every
        call it assists becomes labelled data for a voice screen later.
      </p>

      <H>Success metrics</H>
      <ul className="list-disc space-y-1 pl-5">
        <li><b>North star:</b> hang-up → status set and write-up pasted, under 60 seconds (from several minutes today).</li>
        <li><b>IC complete on the first call:</b> % of connected calls with every required field filled (target 95%).</li>
        <li><b>Throughput:</b> calls per POC per day, 40-50 → 60+, holding the team&apos;s 80% daily conversion.</li>
        <li><b>Guardrail:</b> field accuracy ≥ 95% on a weekly audited sample of recordings.</li>
      </ul>

      <H>Next 2 weeks</H>
      <ul className="list-disc space-y-1.5 pl-5">
        <li><b>Week 1:</b> Exotel click-to-call with recording webhook → server-side speech-to-text that handles Hinglish. Sync layer that writes the write-up + structured fields + Airtable status in one go. Resume agent (newest attachment across email/WhatsApp, Word → PDF). Shadow mode with 2 callers.</li>
        <li><b>Week 2:</b> Follow-up agent on the FU1 → FU2 → final cadence with WATI templates. Per-client rules (location filters, mandatory GitHub links) as config. AM view ranked by fit. Eval set built from audited calls; QA sampler on 5% of calls.</li>
      </ul>

      <H>Top risks</H>
      <div className="space-y-4">
        <div>
          <b>Made-up answers.</b> Every field must carry a verbatim quote; code checks the quote exists in the transcript and
          flags it amber if not; no quote means the field stays empty; recruiter edits are never overwritten. Next: field-level
          accuracy eval against recordings, and blocking “Completed all info” while any field is unverified.
        </div>
        <div>
          <b>Bias.</b> Fit scores can learn to prefer pedigree or accents. Today&apos;s templates even include a “mother tongue
          influence” field. Mitigation: fit is scored only against the JD&apos;s stated must-haves, and every flag must name the
          requirement it maps to. Comms rating stays a human field. Audit score distributions by college tier and location monthly.
        </div>
        <div>
          <b>Cost per call.</b> Rough estimate on the most capable model with a refresh every 20s: about $0.50-0.70 a call
          (prep ~$0.06, ~10 live refreshes ~$0.45, summary ~$0.08). That is in the same range as a caller&apos;s own cost per call
          (₹3-4 LPA over ~900 calls a month is roughly ₹30-40). Fix before scale: refresh only when a new answer lands, move live
          extraction to a small fast model and keep the big model for prep and summary, cache the JD/system prompt. Target
          under ₹5 a call, measured, not assumed.
        </div>
        <div>
          <b>Consent and privacy.</b> Tell candidates the call is transcribed, redact phone/email before model calls, keep
          transcripts on a retention limit.
        </div>
      </div>

      <div className="mt-12 flex gap-3">
        <Link href="/app" className="btn-primary">Open the app</Link>
        <Link href="/#architecture" className="btn-ghost">System design</Link>
      </div>
    </article>
  );
}
