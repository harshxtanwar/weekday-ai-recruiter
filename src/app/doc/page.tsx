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
  ["risks", "Risks"],
  ["next", "Next 2 weeks"],
];

function Sec({ id, n, title, lead, children }: { id: string; n: number; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-line py-14 first:border-0">
      <div className="font-mono text-sm text-gold">{String(n).padStart(2, "0")}</div>
      <h2 className="mt-1 text-3xl font-semibold tracking-tight">{title}</h2>
      {lead && <p className="mt-3 max-w-3xl text-lg text-muted">{lead}</p>}
      <div className="mt-7">{children}</div>
    </section>
  );
}

const Diagram = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <figure className="mt-10 first:mt-0">
    <figcaption className="mb-3 text-lg font-semibold">{title}</figcaption>
    <div className="card overflow-x-auto p-5"><div className="min-w-[760px]">{children}</div></div>
  </figure>
);

const Tile = ({ value, label, note, accent }: { value: string; label: string; note?: string; accent?: boolean }) => (
  <div className="bg-white p-6">
    <div className={`text-4xl font-semibold tracking-tight ${accent ? "text-gold" : ""}`}>{value}</div>
    <div className="mt-2 font-medium">{label}</div>
    {note && <div className="mt-1 text-sm text-muted">{note}</div>}
  </div>
);

const Tiles = ({ cols, children }: { cols: string; children: React.ReactNode }) => (
  <div className={`grid gap-px overflow-hidden rounded-xl border border-line bg-line ${cols}`}>{children}</div>
);

const PROBLEMS: [string, string][] = [
  ["4 tools per call", "Airtable, the platform, the dashboard and a personal call recorder (Wispr Flow, Granola) are opened before every call."],
  ["Typed twice", "Answers are typed during the call, then retyped into structured fields after it."],
  ["Resumes chased by hand", "Missing resumes are requested, downloaded and re-uploaded manually."],
  ["Nothing checked", "No one checks what the caller wrote against what the candidate said."],
];

const AUTOMATIONS: { icon: IconName; name: string; when: string; does: string }[] = [
  { icon: "file", name: "Resume agent", when: "Scheduled · every “Resume follow up” profile", does: "Reads replies to outbound campaigns, picks the latest resume after checks (a PDF, the right sender, newer than the one on file) and uploads it." },
  { icon: "list", name: "Call script", when: "Before the call", does: "15 IC questions, client questions and career gaps with dates. The caller ticks each step off." },
  { icon: "phone", name: "IC fill", when: "Once, when the call ends", does: "Reads the whole call and fills every answer with the quote it came from. The caller checks it." },
  { icon: "check", name: "Summary", when: "Automatically, right after the IC fill", does: "Fit score, red flags, next step and status by the SOP rule, shown to the account manager; write-up in the team's format." },
  { icon: "shield", name: "QA check", when: "Admin, on demand", does: "Flags answers that contradict the recording." },
];

const RISKS: { risk: string; now: string; next: string }[] = [
  { risk: "Made-up answers", now: "Every answer needs a quote from the call; code checks it.", next: "Block “Completed” while any answer is unchecked." },
  { risk: "Bias", now: "Fit scored only on the JD's must-haves; comms rating stays human.", next: "Monthly audit of scores by college and city." },
  { risk: "AI cost", now: "3 Claude calls per candidate (a 4th for admin QA), each one metered.", next: "Alert when a candidate costs over ₹8." },
  { risk: "Careless callers", now: "Admin sees each caller's match rate and contradictions.", next: "Auto-check 5% of calls daily." },
];

export default function Doc() {
  return (
    <div className="mx-auto grid max-w-[1400px] gap-12 px-6 py-12 lg:grid-cols-[200px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav className="sticky top-24 space-y-1 text-[15px]">
          {TOC.map(([id, t], i) => (
            <a key={id} href={`#${id}`} className="block rounded-md px-2 py-1.5 text-muted hover:bg-neutral-50 hover:text-ink">
              <span className="mr-2 font-mono text-xs text-gold">{String(i + 1).padStart(2, "0")}</span>{t}
            </a>
          ))}
        </nav>
      </aside>

      <article className="min-w-0">
        <nav className="-mx-1 mb-6 flex gap-1 overflow-x-auto pb-1 text-sm lg:hidden">
          {TOC.map(([id, t], i) => (
            <a key={id} href={`#${id}`} className="shrink-0 rounded-full border border-line px-3 py-1 text-muted">
              <span className="mr-1 font-mono text-[11px] text-gold">{String(i + 1).padStart(2, "0")}</span>{t}
            </a>
          ))}
        </nav>
        <p className="label">Design doc · the one-page PRD is at <a href="/prd" className="underline">/prd</a></p>
        <h1 className="mt-2 text-5xl font-semibold tracking-tight">Screenpilot</h1>
        <p className="mt-3 text-xl text-muted">An AI co-pilot for Weekday&apos;s recruiter phone screens.</p>
        <div className="mb-12 mt-6"><Link href="/app" className="btn-primary">Open the app</Link></div>

        <Sec id="today" n={1} title="How screening works today" lead="A client shares a role. Weekday finds candidates in its database, reaches out, and a caller screens everyone who replies “interested”.">
          <StoryFlow mode="today" />
          <p className="mt-3 text-sm text-muted">Amber: manual work. Observed in 8 live screens during the work trial.</p>
        </Sec>

        <Sec id="problems" n={2} title="Problems">
          <ol className="grid gap-4 md:grid-cols-2">
            {PROBLEMS.map(([t, d], i) => (
              <li key={t} className="card flex gap-4 p-6">
                <span className="font-mono text-lg text-gold">{i + 1}</span>
                <div><div className="text-lg font-semibold">{t}</div><p className="mt-1 text-neutral-600">{d}</p></div>
              </li>
            ))}
          </ol>
        </Sec>

        <Sec id="solution" n={3} title="Solution" lead="Screenpilot takes over from “interested” to the write-up. The caller still makes the call: candidates ask questions back, and a person handles that better.">
          <StoryFlow mode="pilot" />
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {([
              ["4", "Candidate says “interested”", [
                "The resume agent reads the reply and attaches the latest resume after checks: a PDF, from the right sender, newer than the one on file.",
                "Drive or Dropbox links are logged for the caller, never trusted blindly.",
                "No chasing resumes by hand.",
              ]],
              ["5", "Phone screen", [
                "Before: a call script from the JD and resume, covering the 15 IC questions, the client's questions and career gaps with dates.",
                "During: the call is recorded and transcribed in the browser. The caller follows the script and only talks.",
                "After: the AI agent reads the whole call and fills the IC sheet on the caller's behalf, each answer with the quote it came from.",
              ]],
              ["6", "Write-up and review", [
                "The write-up is generated in the team's template, with fit score, flags and a status set by the SOP rule.",
                "The caller checks and corrects the sheet. The account manager reads a 5-line summary.",
                "The recording is saved. An admin can check any call against it.",
              ]],
            ] as [string, string, string[]][]).map(([n, t, pts]) => (
              <div key={n} className="card p-6">
                <div className="flex items-center gap-2"><span className="font-mono text-sm text-gold">{n}</span><span className="text-lg font-semibold">{t}</span></div>
                <ul className="mt-3 space-y-2 text-neutral-700">
                  {pts.map((x) => <li key={x} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />{x}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </Sec>

        <Sec id="automations" n={4} title="Automations">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {AUTOMATIONS.map((a) => (
              <div key={a.name} className="card p-6">
                <div className="flex items-center gap-3">
                  <IconTile name={a.icon} tone="app" size={38} />
                  <div>
                    <div className="text-lg font-semibold leading-tight">{a.name}</div>
                    <div className="text-sm text-muted">{a.when}</div>
                  </div>
                </div>
                <p className="mt-4 text-neutral-700">{a.does}</p>
              </div>
            ))}
          </div>
        </Sec>

        <Sec id="cost" n={5} title="AI cost per candidate" lead="AI runs 3 times per candidate, never during the call. Measured on a demo call.">
          <Tiles cols="sm:grid-cols-2 xl:grid-cols-4">
            <Tile value="₹2.0" label="Call script" note="Once, before the call · Sonnet" />
            <Tile value="₹1.6" label="IC fill" note="Once, after the call · Sonnet" />
            <Tile value="₹1.6" label="Summary" note="Once, after the IC fill · Sonnet" />
            <Tile value="~₹5" label="Per candidate" note="₹5.2 measured; a 7-min call adds under ₹1" accent />
          </Tiles>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="card p-5">
              <div className="font-semibold">Why not a smaller model?</div>
              <p className="mt-1 text-neutral-700">Haiku is 20× cheaper and was tested side by side. It missed an “offer in hand” on a real call, invented a career gap in a script and misread a hike reason. A wrong answer costs more than ₹5.</p>
            </div>
            <div className="card p-5">
              <div className="font-semibold">Down from ₹24</div>
              <p className="mt-1 text-neutral-700">The first version refreshed answers every 20 seconds on the largest model. One pass after the call does the same job.</p>
            </div>
          </div>
        </Sec>

        <Sec id="impact" n={6} title="Impact" lead="Today each caller covers 40 candidates a day, from 50-60 dials, in a 10-hour day. With 7 callers (the top of the team's 5-7), that is 280 candidates a day.">
          <div className="card space-y-5 p-6">
            {[
              { label: "Today", admin: 5, total: 15, per: 40, adminText: "Prep + write-up · 5 min" },
              { label: "With Screenpilot", admin: 1, total: 11, per: 55, adminText: "1 min" },
            ].map((r) => (
              <div key={r.label}>
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-lg font-medium">{r.label}</span>
                  <span className="text-muted">{r.total} min per candidate → <b className="text-ink">{r.per} candidates a day</b></span>
                </div>
                <div className="flex h-9 overflow-hidden whitespace-nowrap rounded-md text-xs font-medium text-white sm:text-sm" style={{ width: `${(r.total / 15) * 100}%` }}>
                  <div className="grid place-items-center bg-ink" style={{ width: `${(7 / r.total) * 100}%` }}>Call · 7 min</div>
                  <div className="grid place-items-center bg-neutral-400" style={{ width: `${(3 / r.total) * 100}%` }}>Unanswered · 3 min</div>
                  <div className="grid place-items-center bg-amber-500" style={{ width: `${(r.admin / r.total) * 100}%` }}>{r.adminText}</div>
                </div>
              </div>
            ))}
            <ul className="grid gap-2 border-t border-line pt-4 text-sm text-neutral-700 md:grid-cols-3">
              <li className="flex gap-2"><span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-sm bg-ink" />The phone call itself.</li>
              <li className="flex gap-2"><span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-sm bg-neutral-400" />Dials nobody picks up: 10-20 a day, spread across 40 candidates.</li>
              <li className="flex gap-2"><span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-sm bg-amber-500" />Today: opening tools, finding the resume, typing the IC. With Screenpilot: checking the filled IC sheet.</li>
            </ul>
            <p className="text-sm text-muted">15 min = 10-hour day (600 min) ÷ 40 candidates.</p>
          </div>
          <div className="mt-5">
            <Tiles cols="sm:grid-cols-3">
              <Tile value="+37%" label="candidates per caller" note="40 → 55 a day" accent />
              <Tile value="7 → 5" label="callers for about the same volume" note="5 × 55 = 275 a day; or the same 7 cover 385" />
              <Tile value="₹1.75L → ₹1.56L" label="team cost a month" note="5 × ₹25k pay + ₹31k AI (₹5.2 × 6,050 candidates)" />
            </Tiles>
          </div>
          <p className="mt-4 text-muted">Next lever: a WhatsApp agent asks each candidate for a call slot first, cutting the 10-20 dials a day that don&apos;t connect.</p>

        </Sec>

        <Sec id="tracking" n={7} title="Tracking & metrics" lead="Targets for a 2-caller pilot. The admin view tracks them per caller, live.">
          <Tiles cols="sm:grid-cols-2 xl:grid-cols-4">
            <Tile value="55" label="Candidates per caller a day" note="today: 40" />
            <Tile value="< 60 s" label="Hang-up to status set" />
            <Tile value="≥ 80%" label="Conversion" note="all info collected ÷ assigned" />
            <Tile value="≥ 90%" label="Answers match the call" />
            <Tile value="0" label="QA contradictions" />
            <Tile value="~7 min" label="Average call" />
            <Tile value="≤ ₹6" label="AI cost per candidate" note="₹5.2 measured" />
            <Tile value="₹28 → ₹26" label="Cost per candidate" note="caller pay + AI" />
          </Tiles>
          <h3 className="mt-10 text-xl font-semibold">Admins and AMs can see how callers work</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {([
              ["queue", "Daily progress", "Dials and candidates done vs target, per caller."],
              ["chart", "Conversion", "Candidates with every answer collected."],
              ["shield", "Honest data", "Answers that match the recording; contradictions."],
              ["phone", "Any call", "Read the transcript, play the recording, run the QA check."],
            ] as [IconName, string, string][]).map(([icon, t, d]) => (
              <div key={t} className="card p-5">
                <IconTile name={icon} tone="client" size={34} />
                <div className="mt-3 font-semibold">{t}</div>
                <p className="mt-1 text-sm text-neutral-600">{d}</p>
              </div>
            ))}
          </div>
        </Sec>

        <Sec id="design" n={8} title="System design" lead="Numbered markers in each diagram match the notes underneath it.">
          <Diagram title="High-level design: what runs where"><HLD /></Diagram>
          <Diagram title="Low-level design: how the code is organised"><ClassDiagram /></Diagram>
          <Diagram title="Data model: 5 tables"><ERDiagram /></Diagram>
          <Diagram title="One call, step by step"><LiveCallSequence /></Diagram>
        </Sec>

        <Sec id="risks" n={9} title="Risks">
          <div className="grid gap-4 md:grid-cols-2">
            {RISKS.map((r) => (
              <div key={r.risk} className="card p-6">
                <div className="text-lg font-semibold">{r.risk}</div>
                <p className="mt-3 text-neutral-700"><span className="font-medium text-emerald-700">Now: </span>{r.now}</p>
                <p className="mt-1.5 text-neutral-700"><span className="font-medium text-gold">Next: </span>{r.next}</p>
              </div>
            ))}
          </div>
        </Sec>

        <Sec id="next" n={10} title="Next 2 weeks">
          <div className="grid gap-4 md:grid-cols-2">
            {[
              ["Week 1", ["Exotel recordings → Hinglish speech-to-text", "One write to the dashboard and Airtable"]],
              ["Week 2", ["Follow-up agent on WhatsApp", "Test set from audited calls"]],
            ].map(([w, items]) => (
              <div key={w as string} className="card p-6">
                <div className="text-lg font-semibold">{w}</div>
                <ul className="mt-3 space-y-1.5 text-neutral-700">
                  {(items as string[]).map((i) => <li key={i}>· {i}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <Diagram title="Target architecture"><Architecture /></Diagram>
        </Sec>
      </article>
    </div>
  );
}
