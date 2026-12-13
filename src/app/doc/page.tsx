import Link from "next/link";
import Architecture from "@/components/Architecture";
import { ClassDiagram, ERDiagram, HLD, LiveCallSequence } from "@/components/DesignDiagrams";
import { FlowLanes } from "@/components/Flow";

export const metadata = { title: "Screenpilot · PRD & design" };

const TOC: [string, string][] = [
  ["problem", "Problem"],
  ["flow", "Where it fits"],
  ["scope", "What v1 does"],
  ["metrics", "Success metrics"],
  ["hld", "High-level design"],
  ["lld", "Low-level design"],
  ["data", "Data model"],
  ["sequence", "Live call sequence"],
  ["risks", "Risks"],
  ["cost", "Cost per candidate"],
  ["next", "Next 2 weeks & scale"],
];

function Sec({ id, n, title, kicker, children }: { id: string; n: number; title: string; kicker?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-line py-14 first:border-0">
      <div className="text-xs font-medium text-gold">{String(n).padStart(2, "0")}{kicker ? ` · ${kicker}` : ""}</div>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

const Diagram = ({ children, min = 700 }: { children: React.ReactNode; min?: number }) => (
  <div className="card overflow-x-auto p-4"><div style={{ minWidth: min }}>{children}</div></div>
);

function Table({ head, rows }: { head?: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        {head && (
          <thead className="border-b border-line text-left text-xs text-muted">
            <tr>{head.map((h) => <th key={h} className="px-4 py-2 font-medium">{h}</th>)}</tr>
          </thead>
        )}
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line align-top last:border-0">
              {r.map((c, j) => <td key={j} className={`px-4 py-2.5 ${j === 0 ? "font-medium" : "text-neutral-700"}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Doc() {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[180px_1fr]">
      <aside className="hidden lg:block">
        <nav className="sticky top-24 space-y-1 text-sm">
          <div className="mb-3 text-xs font-medium text-muted">Read in this order</div>
          {TOC.map(([id, t], i) => (
            <a key={id} href={`#${id}`} className="block rounded-md px-2 py-1 text-muted hover:bg-neutral-50 hover:text-ink">
              <span className="mr-2 font-mono text-[11px] text-gold">{String(i + 1).padStart(2, "0")}</span>{t}
            </a>
          ))}
        </nav>
      </aside>

      <article>
        <p className="label">PRD + system design · one page</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Screenpilot</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">
          An AI co-pilot for Weekday&apos;s recruiter phone screens. It writes the call script, fills the IC sheet while you talk,
          and checks that what callers write matches what candidates said.
        </p>
        <div className="mt-5 flex gap-3">
          <Link href="/app" className="btn-primary">Open the app</Link>
        </div>

        <Sec id="problem" n={1} title="Problem" kicker="Observed in 8 live screens, work trial Part 1">
          <p className="text-[15px] text-neutral-700">
            Weekday&apos;s RPS callers phone 40-50 candidates a day who replied “interested”, and collect 15 answers per candidate (the IC)
            for the client. The call takes a few minutes. The work around it is manual, slow and unchecked.
          </p>
          <div className="mt-5">
            <Table
              head={["Per candidate", "Today (observed)", "With Screenpilot"]}
              rows={[
                ["Before the call", "Open 4 tools (Airtable, platform, dashboard, WATI), copy the IC template, look for a resume", "One screen: call script, resume and JD ready"],
                ["During the call", "Type answers while talking; work out hike % by hand; questions get skipped", "Answers fill from the transcript; next question shown; hike % computed"],
                ["After the call", "Retype CTC and notice period into structured fields; download and re-upload the resume; set status; no autosave", "Write-up generated in the team template; status set by SOP rule; resume attached by an agent"],
                ["Data quality", "No one checks written answers against the call", "Each answer carries its quote; admin sees mismatches per caller"],
              ]}
            />
          </div>
          <div className="mt-5 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
            {[
              ["₹30-40", "caller cost per call today (₹3-4 LPA, ~900 calls a month)"],
              ["₹24", "AI cost per candidate, measured on a 2-min call (₹55 projected for 5 min; target under ₹10)"],
              ["< 60 s", "target from hang-up to status set; to be measured in a 2-caller pilot"],
            ].map(([n, t]) => (
              <div key={n} className="bg-white p-5"><div className="text-2xl font-semibold">{n}</div><div className="mt-1 text-sm text-muted">{t}</div></div>
            ))}
          </div>
          <p className="mt-4 text-sm text-neutral-700">
            <b>Users:</b> the caller (does the screen) and the admin (needs to trust the data).
          </p>
        </Sec>

        <Sec id="flow" n={2} title="Where it fits">
          <p className="mb-4 text-sm text-muted">Candidates reach the caller already sourced and interested. The IC call is the first human screen.</p>
          <FlowLanes />
        </Sec>

        <Sec id="scope" n={3} title="What v1 does">
          <Table
            head={["Brief asks", "Built"]}
            rows={[
              ["JD + resume (PDF or text)", "Add candidate · resumes also arrive by email and attach themselves"],
              ["Personalised questions", "A call script: the 15 IC questions, client questions and one gap probe, in a natural order"],
              ["Help run the screen", "Live co-pilot: records, transcribes, fills the sheet, shows “say next”"],
              ["Structured summary", "Fit score, flags, next step, SOP status; write-up in the dashboard template"],
              ["Recruiter view", "Queue + daily targets + end-of-day review; admin view with QA"],
            ]}
          />
          <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
            <div className="card p-4"><b>Why assist the caller, not an AI voice call.</b> <span className="text-neutral-700">Candidates ask questions back and need a human. The slow, error-prone part is the admin, so automate that.</span></div>
            <div className="card p-4"><b>Out of v1.</b> <span className="text-neutral-700">AI calling, Exotel, writing to the real dashboard/Airtable, login.</span></div>
          </div>
        </Sec>

        <Sec id="metrics" n={4} title="Success metrics">
          <Table
            head={["Metric", "Definition", "Target"]}
            rows={[
              ["Conversion", "Complete or resume-FU ÷ assigned candidates", "≥ 80% / day (team target)"],
              ["Wrap-up time", "Hang-up → status set", "< 60 s"],
              ["Questions answered", "Required IC questions filled on converted calls", "≥ 95%"],
              ["Matches the call", "Written answers whose quote is found in the transcript", "≥ 90%"],
              ["QA contradictions", "Answers that differ from what was said", "0"],
            ]}
          />
        </Sec>

        <Sec id="hld" n={5} title="High-level design" kicker="what runs where">
          <Diagram><HLD /></Diagram>
          <ul className="mt-4 space-y-1 text-sm text-neutral-700">
            <li>• <b>One Next.js app on Vercel.</b> Every API route is a stateless serverless function; Vercel adds instances with load.</li>
            <li>• <b>Not microservices, on purpose.</b> ~500 calls a day doesn&apos;t need them. Clear layers let any service split out later.</li>
            <li>• <b>The bottleneck is the LLM</b> (latency, cost, rate limits), not the servers or the database.</li>
          </ul>
        </Sec>

        <Sec id="lld" n={6} title="Low-level design" kicker="how the code is organised">
          <Diagram min={900}><ClassDiagram /></Diagram>
          <ul className="mt-4 space-y-1 text-sm text-neutral-700">
            <li>• <b>Routes are thin.</b> They parse input and call one service method.</li>
            <li>• <b>Services hold the use cases.</b> Repositories own SQL. Only <code>ScreeningAI</code> talks to Claude.</li>
            <li>• <b>Rules are pure code</b> (hike %, SOP, quote check), so they are exact and unit tested.</li>
          </ul>
          <div className="mt-4">
            <Table
              head={["Endpoint", "Does"]}
              rows={[
                ["POST /api/candidates", "Add candidate (+ new JD), store resume"],
                ["POST /api/candidates/:id/prep", "AI: call script, snapshot, probes"],
                ["POST /api/candidates/:id/extract", "AI: transcript → answers with quotes (every 20 s live)"],
                ["POST /api/candidates/:id/summary", "AI: fit, flags, next step, status"],
                ["POST /api/candidates/:id/audit", "AI (admin): written answers vs transcript"],
                ["POST /api/candidates/:id/call · /recordings", "Call events · audio upload"],
                ["POST /api/inbound/email", "Email webhook → resume agent"],
              ]}
            />
          </div>
        </Sec>

        <Sec id="data" n={7} title="Data model" kicker="4 tables">
          <Diagram><ERDiagram /></Diagram>
        </Sec>

        <Sec id="sequence" n={8} title="One live call, step by step">
          <Diagram><LiveCallSequence /></Diagram>
        </Sec>

        <Sec id="risks" n={9} title="Risks">
          <Table
            head={["Risk", "Built in v1", "Next"]}
            rows={[
              ["Made-up answers", "Every answer needs a quote; code checks it; caller edits never overwritten; admin QA", "Block “Completed” while any answer is unverified"],
              ["Bias", "Fit scored only against the JD's stated must-haves; comms rating stays human", "Monthly audit of scores by college and location"],
              ["Cost per call", "Every Claude call is metered (tokens, $, latency) per candidate. Measured: $0.28 for a 2-min demo call; ~$0.65 (₹55) projected for a 5-min call", "Small model for live fill + send only new lines → ~₹9; under ₹5 with a mid model for script/summary"],
              ["Bad data from ops", "Evidence %, contradictions and most-missed questions per caller", "Auto-QA 5% of calls daily"],
            ]}
          />
        </Sec>

        <Sec id="cost" n={10} title="Cost per candidate (measured)" kicker="from the ai_calls table">
          <Table
            head={["Step", "When", "Calls", "Tokens in / out", "Cost"]}
            rows={[
              ["Call script", "Once, before the call", "1", "4.9k / 1.6k", "$0.052"],
              ["Live IC fill", "Every 20 s while new speech arrives", "5", "17.2k / 4.8k", "$0.164"],
              ["Summary", "Once, at wrap-up", "1", "7.2k / 0.7k", "$0.044"],
              ["Admin QA", "Optional, per audited call", "1", "1.8k / 0.7k", "$0.021"],
              ["Total", "2-min demo call, claude-opus-5-5 ($4 / $20 per M tokens)", "8", "31k / 7.8k", "$0.28 ≈ ₹24"],
            ]}
          />
          <p className="mt-3 text-sm text-neutral-700">
            Live fill dominates (59%) because it re-reads the whole transcript each refresh. A 5-minute call is ~15 refreshes → ~$0.65 (₹55),
            above a caller&apos;s ~₹35 per call. Fix: small model for live fill (40× cheaper per token) and send only new lines.
          </p>
        </Sec>

        <Sec id="next" n={11} title="Next 2 weeks, then scale">
          <Table
            head={["When", "Build"]}
            rows={[
              ["Week 1", "Exotel recordings → server-side Hinglish speech-to-text. Sync layer: one write to dashboard + Airtable."],
              ["Week 2", "Follow-up agent (FU1 → FU2 → final, WATI templates). Cost cuts. Eval set from audited calls."],
            ]}
          />
          <div className="mt-6"><Diagram><Architecture /></Diagram></div>
        </Sec>
      </article>
    </div>
  );
}
