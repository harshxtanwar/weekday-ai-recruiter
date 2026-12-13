import Link from "next/link";
import Architecture from "@/components/Architecture";
import { ClassDiagram, ERDiagram, HLD, LiveCallSequence } from "@/components/DesignDiagrams";
import { FlowLanes } from "@/components/Flow";

export const metadata = { title: "Screenpilot · PRD & design" };

const TOC: [string, string][] = [
  ["problem", "Problem"],
  ["flow", "Where it fits"],
  ["scope", "What the prototype does"],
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

function Explain({ oneLine, steps }: { oneLine: string; steps: string[] }) {
  return (
    <div className="mt-4 rounded-xl border border-line bg-neutral-50 p-5">
      <div className="text-xs font-semibold uppercase tracking-wide text-gold">How to read this</div>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-neutral-700">
        {steps.map((s) => <li key={s}>{s}</li>)}
      </ol>
      <p className="mt-3 border-t border-line pt-3 text-sm"><b>In one line:</b> {oneLine}</p>
    </div>
  );
}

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
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[180px_minmax(0,1fr)]">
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

      <article className="min-w-0">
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
          <Explain
            oneLine="A role comes in, Weekday finds and contacts candidates, and Screenpilot takes over from the moment a candidate says “interested” until the call is written up and checked."
            steps={[
              "Steps 1-4 already exist at Weekday: the client shares a JD, candidates are found in Weekday's database and contacted by email and WhatsApp, and some reply “interested”.",
              "Step 5: each interested candidate lands in a caller's queue.",
              "Step 6: if the resume is missing, the resume agent attaches it as soon as the candidate emails it.",
              "Steps 7-9: the caller gets a script, makes the call with live help, and gets the summary and write-up at the end.",
              "Step 10: an admin sees every caller's numbers and can check any call. Step 11 (next): the account manager sends the profile to the client.",
            ]}
          />
        </Sec>

        <Sec id="scope" n={3} title="What the prototype does">
          <p className="mb-4 text-sm text-muted">Each requirement in the work-trial brief, and how the prototype meets it.</p>
          <Table
            head={["The brief asks for", "What the prototype does"]}
            rows={[
              ["Take a JD and a resume", "Add a candidate with a JD and a PDF or pasted resume. Resumes emailed by candidates are attached automatically."],
              ["Personalised screening questions", "Writes a call script: the 15 standard questions, the client's extra questions, and questions about career gaps, in the order to ask them."],
              ["Help run the screen", "During the call: records and transcribes it, fills in the answers, and shows the next question to ask."],
              ["A structured summary", "After the call: fit score against the JD, green and red flags, next step, status, and the write-up to paste into the dashboard."],
              ["A recruiter view", "A call queue with daily targets. An admin view shows each caller's numbers and AI cost."],
            ]}
          />
          <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
            <div className="card p-4"><b>Why help the caller instead of an AI making the call.</b> <span className="text-neutral-700">Candidates ask questions back and some answers only come out in follow-ups. A person handles that well; the slow part is the admin around the call.</span></div>
            <div className="card p-4"><b>Not in the prototype.</b> <span className="text-neutral-700">AI phone calls, Exotel, writing to Weekday&apos;s real dashboard or Airtable, login.</span></div>
          </div>
        </Sec>

        <Sec id="metrics" n={4} title="Success metrics">
          <Table
            head={["Metric", "Definition", "Target"]}
            rows={[
              ["Conversion", "Candidates with all info collected (or only the resume pending) ÷ candidates assigned", "≥ 80% a day (team target)"],
              ["Wrap-up time", "Hang-up → status set", "< 60 s"],
              ["Questions answered", "Required IC questions filled on converted calls", "≥ 95%"],
              ["Matches the call", "Written answers whose quote is found in the transcript", "≥ 90%"],
              ["QA contradictions", "Answers that differ from what was said", "0"],
            ]}
          />
        </Sec>

        <Sec id="hld" n={5} title="High-level design" kicker="what runs where">
          <Diagram><HLD /></Diagram>
          <Explain
            oneLine="The browser talks to one app on Vercel; that app stores records in Postgres, files in Blob storage, and asks Claude for anything that needs judgement."
            steps={[
              "Start on the left. The caller uses the app in Chrome. The browser itself turns speech into text and records the call audio, so that costs nothing.",
              "Everything else runs in one Next.js app on Vercel (the dashed box). Pages are built on the server; buttons call API routes.",
              "API routes only receive the request and pass it to a service. Services hold the logic; fixed rules (hike %, status) are plain code.",
              "On the right are the three things the app depends on: Postgres keeps every record, Blob keeps the PDFs and recordings, Claude writes the script, fills the answers and writes the summary.",
              "Bottom left: when a candidate emails a resume, the email service sends it to the app (a webhook), and the resume agent attaches it.",
              "Why one app and not microservices: about 500 calls a day doesn't need them. The layers inside are separate, so any one can be split out later.",
            ]}
          />
        </Sec>

        <Sec id="lld" n={6} title="Low-level design" kicker="how the code is organised">
          <Diagram min={900}><ClassDiagram /></Diagram>
          <Explain
            oneLine="Each request goes down the layers: route → service → repository or AI → database. Each layer has one job."
            steps={[
              "Follow one click, “Wrap up the call”. The browser sends POST /api/candidates/1/summary.",
              "The route (top row) reads the candidate id and calls one method: CandidateService.summarize(1).",
              "The service loads the candidate and the job through CandidateRepository, the only place that writes SQL for candidates.",
              "It asks ScreeningAI for the summary. ScreeningAI is the only class that calls Claude; it checks the reply against a schema and logs tokens and cost.",
              "The service then applies the status rule from domain/ (plain code, unit tested), saves the summary, and adds an entry to the EventLog.",
              "The route returns the result. To change the database or the AI provider, only one class changes.",
            ]}
          />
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

        <Sec id="data" n={7} title="Data model" kicker="5 tables">
          <Diagram><ERDiagram /></Diagram>
          <Explain
            oneLine="One job has many candidates; every recording, event and AI call belongs to one candidate."
            steps={[
              "jobs is the starting point: one row per client role, with the JD and the account manager's extra questions. Its key is id.",
              "candidates holds one row per candidate for that role. job_id points back to the job, so “all candidates for Kestrel Pay” is one lookup. caller says whose queue they are in.",
              "Everything from the call lives on the candidate row: the script (prep), the transcript, the answers, the summary and the QA result. Answers are stored as JSON because each client adds different questions.",
              "Three tables hang off candidates through candidate_id: recordings (one row per call recording; the audio file itself is in Blob), events (a log of everything that happened, used for the timeline and the daily metrics) and ai_calls (tokens and cost of every Claude request).",
              "Example: Rakesh's AI cost = ai_calls joined to candidates where caller = 'Rakesh'.",
            ]}
          />
        </Sec>

        <Sec id="sequence" n={8} title="One live call, step by step">
          <Diagram><LiveCallSequence /></Diagram>
          <Explain
            oneLine="During the call the browser sends the transcript every 20 seconds; Claude returns answers with quotes; code checks the quotes and the sheet updates."
            steps={[
              "Read top to bottom; each arrow is one message. The four columns are the browser, the app's API, Claude, and storage.",
              "Call starts: the browser starts transcribing and recording, and the app logs “call started”.",
              "Every 20 seconds: the browser sends the transcript so far. Claude returns each answer with the exact words it came from. Code checks those words are really in the transcript, keeps anything the caller typed, saves, and the sheet on screen updates.",
              "Call ends: the recording is uploaded and stored, and the app logs “call ended”.",
              "Wrap-up: Claude writes the summary from the resume, JD, answers and any earlier call notes; it is saved with a status change.",
            ]}
          />
        </Sec>

        <Sec id="risks" n={9} title="Risks">
          <Table
            head={["Risk", "In the prototype", "Next"]}
            rows={[
              ["Made-up answers", "Every answer needs a quote; code checks it; caller edits never overwritten; admin QA", "Block “Completed” while any answer is unverified"],
              ["Bias", "Fit scored only against the JD's stated must-haves; comms rating stays human", "Monthly audit of scores by college and location"],
              ["Cost per call", "Every Claude call is metered (tokens, $, latency) per candidate. Measured: $0.28 for a 2-min demo call; ~$0.65 (₹55) projected for a 5-min call", "Small model for live fill + send only new lines → ~₹9; under ₹5 with a mid model for script/summary"],
              ["Bad data from callers", "Per caller: answers matching the call, contradictions, most-missed questions", "Auto-check 5% of calls daily"],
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
          <Explain
            oneLine="Today the prototype covers the call. In production, every trigger becomes an event, small agents handle each job, and one sync layer writes the results to every Weekday system."
            steps={[
              "Left: things that start work (a reply, an assignment, a call, a schedule). Each becomes an event on a queue, so nothing is lost if a step fails.",
              "Middle: one agent per job. Coloured boxes are built today; grey ones are next.",
              "Right: the sync layer writes each result once to the dashboard, Airtable and WhatsApp, so no one types the same data twice.",
            ]}
          />
        </Sec>
      </article>
    </div>
  );
}
