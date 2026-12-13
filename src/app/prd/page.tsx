import Link from "next/link";
import { StoryFlow } from "@/components/Flow";
import { IconTile, type IconName, type Tone } from "@/components/icons";

export const metadata = { title: "Screenpilot · PRD" };

function Sec({ n, title, lead, children }: { n: number; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-10 first:border-0 print:break-inside-avoid print:py-4">
      <div className="font-mono text-sm text-gold">{String(n).padStart(2, "0")}</div>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight print:text-lg">{title}</h2>
      {lead && <p className="mt-2 max-w-3xl text-lg text-muted print:text-sm">{lead}</p>}
      <div className="mt-5 print:mt-3">{children}</div>
    </section>
  );
}

const Tile = ({ value, label, note, accent }: { value: string; label: string; note?: string; accent?: boolean }) => (
  <div className="bg-white p-5 print:p-3">
    <div className={`text-3xl font-semibold tracking-tight print:text-xl ${accent ? "text-gold" : ""}`}>{value}</div>
    <div className="mt-1.5 font-medium print:text-xs">{label}</div>
    {note && <div className="mt-0.5 text-sm text-muted print:text-[10px]">{note}</div>}
  </div>
);

const USERS: { icon: IconName; tone: Tone; who: string; need: string }[] = [
  { icon: "phone", tone: "app", who: "Caller (primary)", need: "Screens 40 “interested” candidates a day. Needs the script ready, the write-up done for them, and no resume chasing." },
  { icon: "shield", tone: "client", who: "Admin / team lead", need: "Needs to see who is behind target and whose answers don't match their calls." },
  { icon: "user", tone: "ext", who: "Account manager", need: "Needs a 5-line verdict per candidate before sending the profile to the client." },
];

const BUILD: { icon: IconName; name: string; kind: "Agent" | "Platform"; trigger: string; output: string; eng: string; live: boolean }[] = [
  { icon: "file", name: "Resume agent", kind: "Agent", trigger: "Candidate replies; scheduled sweep", output: "Latest resume attached, status moves on", eng: "Email webhook, sender match, newest-PDF check, link guardrail", live: true },
  { icon: "list", name: "Call-script agent", kind: "Agent", trigger: "Before the call", output: "IC questions, client questions, career gaps with dates", eng: "Claude reads JD + resume PDF; structured JSON", live: true },
  { icon: "ai", name: "IC-fill agent", kind: "Agent", trigger: "The call ends", output: "Every IC answer with the quote it came from", eng: "Whole-transcript pass; quote check in code; caller edits win", live: true },
  { icon: "check", name: "Summary agent", kind: "Agent", trigger: "Right after the IC fill", output: "Fit score, red flags, next step, status", eng: "Fit vs JD must-haves; status by SOP rule in code", live: true },
  { icon: "shield", name: "QA agent", kind: "Agent", trigger: "Admin, on demand (5% daily next)", output: "Answers that contradict the recording", eng: "Written answers vs transcript, per field", live: true },
  { icon: "phone", name: "Call workspace", kind: "Platform", trigger: "Caller opens a candidate", output: "Script, live transcript, recording, IC sheet", eng: "Browser speech-to-text + recording; Blob storage", live: true },
  { icon: "chart", name: "Queue and admin view", kind: "Platform", trigger: "All day", output: "Targets, conversion, data quality, AI cost per caller", eng: "Event log → metrics; every AI call metered", live: true },
  { icon: "send", name: "Follow-up agent", kind: "Agent", trigger: "No answer; resume pending", output: "WhatsApp nudges and call slots", eng: "WATI templates on a schedule", live: false },
];

/** The PRD the brief asks for, in the same visual language as the design doc. */
export default function Prd() {
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12 print:max-w-none print:px-0 print:py-0">
      <div className="mb-12 flex flex-wrap items-center justify-between gap-6 print:mb-4">
        <div>
          <p className="label">PRD · Weekday founder&apos;s office work trial</p>
          <h1 className="mt-2 text-5xl font-semibold tracking-tight print:text-3xl">Screenpilot</h1>
          <p className="mt-3 text-xl text-muted print:text-base">An AI co-pilot that does the work around a recruiter&apos;s phone screen, so the caller only talks.</p>
        </div>
        <div className="flex gap-2 print:hidden">
          <Link href="/app" className="btn-primary">Try the demo</Link>
          <Link href="/doc" className="btn-ghost">Design doc</Link>
        </div>
      </div>

      <Sec n={1} title="Problem" lead="A 7-minute call costs a caller 15 minutes. The rest is admin, and nobody checks the data.">
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3 print:grid-cols-3">
          <Tile value="15 min" label="per candidate today" note="7 call + 3 unanswered dials + 5 prep and write-up" />
          <Tile value="4 tools" label="open for every call" note="Airtable, platform, dashboard, call recorder" />
          <Tile value="0" label="checks on written answers" note="bad data can reach the client" />
        </div>
      </Sec>

      <Sec n={2} title="Users">
        <div className="grid gap-4 md:grid-cols-3 print:grid-cols-3">
          {USERS.map((u) => (
            <div key={u.who} className="card p-5 print:p-3">
              <div className="flex items-center gap-3"><IconTile name={u.icon} tone={u.tone} size={34} /><div className="text-lg font-semibold print:text-sm">{u.who}</div></div>
              <p className="mt-3 text-neutral-700 print:text-xs">{u.need}</p>
            </div>
          ))}
        </div>
      </Sec>

      <Sec n={3} title="Flow" lead="Steps 1-3 exist at Weekday today. Screenpilot takes over steps 4-6; the caller still makes the call.">
        <StoryFlow mode="pilot" />
      </Sec>

      <Sec n={4} title="What we build" lead="Five AI agents and two platform pieces, all live in the prototype. One agent is next.">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 print:grid-cols-4 print:gap-2">
          {BUILD.map((b) => (
            <div key={b.name} className={`card flex flex-col p-5 print:p-3 ${b.live ? "" : "border-dashed"}`}>
              <div className="flex items-center justify-between gap-2">
                <IconTile name={b.icon} tone={b.live ? "app" : "next"} size={34} />
                <span className={`chip ${b.live ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-neutral-100 text-neutral-600 ring-neutral-200"}`}>{b.live ? "Live" : "Next"}</span>
              </div>
              <div className="mt-3 font-semibold">{b.name} <span className="text-xs font-normal text-muted">· {b.kind}</span></div>
              <dl className="mt-2 space-y-1.5 text-sm print:text-[10px]">
                <div><dt className="inline text-muted">When: </dt><dd className="inline">{b.trigger}</dd></div>
                <div><dt className="inline text-muted">Gives: </dt><dd className="inline">{b.output}</dd></div>
                <div><dt className="inline text-muted">Built with: </dt><dd className="inline text-neutral-700">{b.eng}</dd></div>
              </dl>
            </div>
          ))}
        </div>
      </Sec>

      <Sec n={5} title="Success metrics" lead="Measured per caller in a 2-caller pilot.">
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 xl:grid-cols-4 print:grid-cols-4">
          <Tile value="40 → 55" label="candidates per caller a day" accent />
          <Tile value="< 60 s" label="hang-up to status set" />
          <Tile value="≥ 90%" label="answers that match the call" />
          <Tile value="≤ ₹6" label="AI cost per candidate" note="₹5.2 measured" />
        </div>
      </Sec>

      <Sec n={6} title="Next 2 weeks and top risks">
        <div className="grid gap-4 md:grid-cols-2 print:grid-cols-2">
          <div className="card p-6 print:p-3">
            <div className="text-lg font-semibold print:text-sm">Next 2 weeks</div>
            <ol className="mt-3 space-y-2 text-neutral-700 print:text-xs">
              <li><b>Week 1</b> · Exotel recordings → Hinglish speech-to-text; one write to the dashboard and Airtable</li>
              <li><b>Week 2</b> · Follow-up agent on WhatsApp; eval set from audited calls</li>
            </ol>
          </div>
          <div className="card p-6 print:p-3">
            <div className="text-lg font-semibold print:text-sm">Top risks → guardrail</div>
            <ul className="mt-3 space-y-2 text-neutral-700 print:text-xs">
              <li><b>Made-up answers</b> → every answer needs a quote, checked by code</li>
              <li><b>Bias</b> → fit scored only on the JD&apos;s must-haves; comms rating stays human</li>
              <li><b>Cost per call</b> → 3 metered AI calls, ~₹5 vs ~₹21 of caller time</li>
            </ul>
          </div>
        </div>
      </Sec>
    </div>
  );
}
