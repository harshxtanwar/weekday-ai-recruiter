import Link from "next/link";
import Architecture from "@/components/Architecture";
import { ClassDiagram, ERDiagram, HLD, LiveCallSequence } from "@/components/DesignDiagrams";
import { StoryFlow } from "@/components/Flow";
import { IconTile, type IconName } from "@/components/icons";

export const metadata = { title: "Screenpilot · PRD & design" };

const TOC: [string, string][] = [
  ["today", "How screening works"],
  ["problems", "Problems"],
  ["solution", "Solution"],
  ["automations", "Automations"],
  ["cost", "AI cost"],
  ["impact", "Impact"],
  ["tracking", "Tracking & metrics"],
  ["design", "System design"],
  ["next", "Risks & next 2 weeks"],
];

function Sec({ id, n, title, lead, children }: { id: string; n: number; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-line py-12 first:border-0">
      <div className="font-mono text-xs text-gold">{String(n).padStart(2, "0")}</div>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h2>
      {lead && <p className="mt-2 max-w-2xl text-[15px] text-muted">{lead}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

const Diagram = ({ title, children, min = 700 }: { title?: string; children: React.ReactNode; min?: number }) => (
  <figure className="mt-8 first:mt-0">
    {title && <figcaption className="mb-2 text-sm font-semibold">{title}</figcaption>}
    <div className="card overflow-x-auto p-4"><div style={{ minWidth: min }}>{children}</div></div>
  </figure>
);

function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[560px] text-sm">
        <thead className="border-b border-line text-left text-xs text-muted">
          <tr>{head.map((h) => <th key={h} className="px-4 py-2 font-medium">{h}</th>)}</tr>
        </thead>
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

const Stat = ({ value, label, accent }: { value: string; label: string; accent?: boolean }) => (
  <div className="bg-white p-5">
    <div className={`text-3xl font-semibold tracking-tight ${accent ? "text-gold" : ""}`}>{value}</div>
    <div className="mt-1 text-sm text-muted">{label}</div>
  </div>
);

const PROBLEMS: [string, string][] = [
  ["4 tools per call", "Airtable, the platform, the dashboard and WhatsApp are opened before every call."],
  ["Typed twice", "Answers are typed during the call, then retyped into structured fields after it."],
  ["Resumes chased by hand", "Missing resumes are requested, downloaded and re-uploaded manually."],
  ["Nothing checked", "No one checks what the caller wrote against what the candidate said."],
];

const AUTOMATIONS: { icon: IconName; name: string; when: string; does: string }[] = [
  { icon: "file", name: "Resume agent", when: "On each reply · sweep every 3 h", does: "Attaches the newest PDF. Logs Drive links for the caller." },
  { icon: "list", name: "Call script", when: "Before the call", does: "15 IC questions, client questions, career gaps with dates." },
  { icon: "phone", name: "Live fill", when: "Every 20 s on the call", does: "Fills the IC sheet with quotes. Shows the next question." },
  { icon: "check", name: "Wrap-up", when: "On hang-up", does: "Fit score, flags, status by SOP rule, write-up in team format." },
  { icon: "shield", name: "QA check", when: "Admin, on demand", does: "Flags answers that contradict the call." },
];

export default function Doc() {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[180px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav className="sticky top-24 space-y-1 text-sm">
          {TOC.map(([id, t], i) => (
            <a key={id} href={`#${id}`} className="block rounded-md px-2 py-1 text-muted hover:bg-neutral-50 hover:text-ink">
              <span className="mr-2 font-mono text-[11px] text-gold">{String(i + 1).padStart(2, "0")}</span>{t}
            </a>
          ))}
        </nav>
      </aside>

      <article className="min-w-0">
        <p className="label">PRD + system design</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Screenpilot</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">An AI co-pilot for Weekday&apos;s recruiter phone screens.</p>
        <div className="mt-5"><Link href="/app" className="btn-primary">Open the app</Link></div>

        <Sec id="today" n={1} title="How screening works today" lead="A client shares a role. Weekday finds candidates in its database, reaches out, and a caller screens everyone who replies “interested”.">
          <StoryFlow mode="today" />
          <p className="mt-3 text-xs text-muted">Amber: manual work. Observed in 8 live screens during the work trial.</p>
        </Sec>

        <Sec id="problems" n={2} title="Problems">
          <ol className="grid gap-3 sm:grid-cols-2">
            {PROBLEMS.map(([t, d], i) => (
              <li key={t} className="card flex gap-4 p-5">
                <span className="font-mono text-sm text-gold">{i + 1}</span>
                <div><div className="font-semibold">{t}</div><p className="mt-1 text-sm text-neutral-600">{d}</p></div>
              </li>
            ))}
          </ol>
        </Sec>

        <Sec id="solution" n={3} title="Solution" lead="Screenpilot takes over from “interested” to the write-up. The caller still makes the call: candidates ask questions back, and a person handles that better.">
          <StoryFlow mode="pilot" />
        </Sec>

        <Sec id="automations" n={4} title="Automations">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {AUTOMATIONS.map((a) => (
              <div key={a.name} className="card p-4">
                <div className="flex items-center gap-3">
                  <IconTile name={a.icon} tone="app" size={32} />
                  <div>
                    <div className="font-semibold leading-tight">{a.name}</div>
                    <div className="text-xs text-muted">{a.when}</div>
                  </div>
                </div>
                <p className="mt-3 text-sm text-neutral-700">{a.does}</p>
              </div>
            ))}
          </div>
        </Sec>

        <Sec id="cost" n={5} title="AI cost per screen" lead="Every Claude call is logged with its tokens and cost.">
          <Table
            head={["Setup", "AI cost per screen"]}
            rows={[
              ["Prototype, 2-min demo call (measured)", "₹24"],
              ["Prototype, 7-min call (estimate)", "~₹75"],
              ["Production: small model for live fill, only new lines sent", "~₹5"],
            ]}
          />
          <p className="mt-3 text-sm text-neutral-700">Live fill is 60% of the cost: it re-reads the whole transcript every 20 seconds.</p>
        </Sec>

        <Sec id="impact" n={6} title="Impact" lead="10-hour day, 7-minute call.">
          <div className="card space-y-4 p-5">
            {[
              { label: "Today", admin: 5, total: 12, screens: 50 },
              { label: "With Screenpilot", admin: 1, total: 8, screens: 75 },
            ].map((r) => (
              <div key={r.label}>
                <div className="mb-1.5 flex items-baseline justify-between text-sm">
                  <span className="font-medium">{r.label}</span>
                  <span className="text-muted">{r.total} min per screen → <b className="text-ink">{r.screens} screens a day</b></span>
                </div>
                <div className="flex h-7 overflow-hidden rounded-md text-xs font-medium text-white" style={{ width: `${(r.total / 12) * 100}%` }}>
                  <div className="grid place-items-center bg-ink" style={{ width: `${(7 / r.total) * 100}%` }}>Call 7 min</div>
                  <div className="grid place-items-center bg-amber-500" style={{ width: `${(r.admin / r.total) * 100}%` }}>{r.admin} min</div>
                </div>
              </div>
            ))}
            <p className="text-xs text-muted">Amber: prep and write-up. Today&apos;s 5 minutes is an estimate from the trial screens; a pilot measures it.</p>
          </div>
          <div className="mt-4 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
            <Stat value="+50%" label="screens per caller a day" accent />
            <Stat value="₹23 → ₹20" label="cost per screen: caller pay + AI" />
            <Stat value="₹25k" label="caller pay a month (₹10-25k fixed + ₹5-10k bonus)" />
          </div>
          <p className="mt-3 text-xs text-muted">Per screen: ₹25k ÷ 1,100 screens = ₹23 today; ₹25k ÷ 1,650 = ₹15 + ₹5 AI = ₹20.</p>
        </Sec>

        <Sec id="tracking" n={7} title="Tracking & metrics" lead="An admin toggle shows each caller's numbers, updated live.">
          <Table
            head={["Metric", "What it measures", "Target"]}
            rows={[
              ["Call length", "Average connected call", "~7 min"],
              ["Screens per caller", "Connected screens a day", "75"],
              ["Wrap-up time", "Hang-up → status set", "< 60 s"],
              ["Conversion", "All info collected ÷ assigned", "≥ 80%"],
              ["Matches the call", "Answers whose quote is in the transcript", "≥ 90%"],
              ["QA contradictions", "Answers that differ from what was said", "0"],
              ["AI cost", "Per candidate and per caller", "≤ ₹5"],
            ]}
          />
        </Sec>

        <Sec id="design" n={8} title="System design">
          <Diagram title="High-level design"><HLD /></Diagram>
          <Diagram title="Low-level design: code layers"><ClassDiagram /></Diagram>
          <Diagram title="Data model: 5 tables"><ERDiagram /></Diagram>
          <Diagram title="One live call"><LiveCallSequence /></Diagram>
        </Sec>

        <Sec id="next" n={9} title="Risks & next 2 weeks">
          <Table
            head={["Risk", "Guardrail in the prototype", "Next"]}
            rows={[
              ["Made-up answers", "Every answer needs a quote, checked by code; caller edits win", "Block “Completed” while any answer is unverified"],
              ["Bias", "Fit scored only on the JD's must-haves; comms rating stays human", "Monthly audit of scores by college and location"],
              ["Cost per call", "Every Claude call metered", "Small model for live fill → ~₹5"],
              ["Bad caller data", "Per-caller match rate and contradictions", "Auto-check 5% of calls daily"],
            ]}
          />
          <div className="mt-4">
            <Table
              head={["When", "Build"]}
              rows={[
                ["Week 1", "Exotel recordings → Hinglish speech-to-text. One sync write to dashboard + Airtable."],
                ["Week 2", "Follow-up agent on WhatsApp. Cost cuts. Eval set from audited calls."],
              ]}
            />
          </div>
          <Diagram title="Target architecture"><Architecture /></Diagram>
        </Sec>
      </article>
    </div>
  );
}
