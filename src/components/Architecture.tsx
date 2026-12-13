import { SvgTile, type IconName, type Tone } from "./icons";

// System design for the full AI recruiter backend. Filled = built in the prototype, dashed = next.
type Box = { x: number; y: number; w: number; h: number; title: string; sub?: string; built?: boolean; icon?: IconName; tone?: Tone };

const TRIGGERS: Box[] = [
  { x: 20, y: 70, w: 220, h: 58, title: "Candidate replies", icon: "mail", tone: "ext", sub: "email (built) / WhatsApp", built: true },
  { x: 20, y: 146, w: 220, h: 58, title: "Assigned to a caller", icon: "queue", tone: "client", sub: "status → To be called", built: true },
  { x: 20, y: 222, w: 220, h: 58, title: "Click-to-call", icon: "phone", tone: "client", sub: "Exotel / browser mic", built: true },
  { x: 20, y: 298, w: 220, h: 58, title: "Scheduler", icon: "clock", tone: "next", sub: "Vercel Schedules (cron)" },
];
const AGENTS: Box[] = [
  { x: 420, y: 40, w: 250, h: 58, title: "Resume agent", icon: "file", tone: "app", sub: "newest resume in replies → attach", built: true },
  { x: 420, y: 112, w: 250, h: 58, title: "Call script agent", icon: "list", tone: "app", sub: "JD + resume → questions, gaps", built: true },
  { x: 420, y: 184, w: 250, h: 58, title: "IC fill agent", icon: "ai", tone: "app", sub: "after the call: answers + quotes", built: true },
  { x: 420, y: 256, w: 250, h: 58, title: "Summary + SOP rules", icon: "check", tone: "app", sub: "fit, flags, hike %, status", built: true },
  { x: 420, y: 328, w: 250, h: 58, title: "Follow-up agent", icon: "send", tone: "app", sub: "WATI templates, reschedules" },
];
const OUTPUTS: Box[] = [
  { x: 860, y: 40, w: 220, h: 58, title: "Candidate dashboard", icon: "database", tone: "data", sub: "write-up + structured fields" },
  { x: 860, y: 112, w: 220, h: 58, title: "Airtable", icon: "database", tone: "data", sub: "status · caller notes" },
  { x: 860, y: 184, w: 220, h: 58, title: "Recruiter UI", icon: "browser", tone: "client", sub: "queue · co-pilot · copy", built: true },
  { x: 860, y: 256, w: 220, h: 58, title: "Account manager queue", icon: "user", tone: "client", sub: "fit-ranked summaries" },
  { x: 860, y: 328, w: 220, h: 58, title: "WhatsApp (WATI)", icon: "chat", tone: "ext", sub: "nudges, resume requests" },
];

function Node({ b }: { b: Box }) {
  return (
    <g>
      <rect
        x={b.x}
        y={b.y}
        width={b.w}
        height={b.h}
        rx={12}
        fill={b.built ? "#eef2ff" : "#ffffff"}
        stroke={b.built ? "#4f46e5" : "#d1d5db"}
        strokeWidth={b.built ? 1.6 : 1.2}
        strokeDasharray={b.built ? undefined : "5 4"}
      />
      {b.icon && <SvgTile x={b.x + 10} y={b.y + 12} name={b.icon} tone={b.built ? b.tone ?? "app" : "next"} size={34} />}
      <text x={b.x + (b.icon ? 54 : 14)} y={b.y + 26} fontSize={14} fontWeight={600} fill="#0a0a0a">{b.title}</text>
      {b.sub && <text x={b.x + (b.icon ? 54 : 14)} y={b.y + 44} fontSize={11.5} fill="#6b7280">{b.sub}</text>}
    </g>
  );
}

const arrow = (x1: number, y1: number, x2: number, y2: number, key: string) => (
  <path key={key} d={`M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}`} fill="none" stroke="#9ca3af" strokeWidth={1.2} markerEnd="url(#arr)" />
);

export default function Architecture() {
  const busX = 280, busW = 100, busY = 60, busH = 306;
  const syncX = 710, syncW = 110;
  return (
    <svg viewBox="0 0 1100 590" className="h-auto w-full" role="img" aria-label="System design of the AI recruiter backend">
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#9ca3af" />
        </marker>
      </defs>

      <text x={20} y={30} fontSize={12} fontWeight={600} letterSpacing={1.5} fill="#4f46e5">1 · TRIGGERS</text>
      <text x={busX} y={30} fontSize={12} fontWeight={600} letterSpacing={1.5} fill="#4f46e5">2 · QUEUE</text>
      <text x={420} y={30} fontSize={12} fontWeight={600} letterSpacing={1.5} fill="#4f46e5">3 · AGENTS</text>
      <text x={710} y={30} fontSize={12} fontWeight={600} letterSpacing={1.5} fill="#4f46e5">4 · SYNC</text>
      <text x={860} y={30} fontSize={12} fontWeight={600} letterSpacing={1.5} fill="#4f46e5">5 · SYSTEMS OF RECORD</text>

      {/* event bus */}
      <rect x={busX} y={busY} width={busW} height={busH} rx={14} fill="#0a0a0a" />
      <text x={busX + busW / 2} y={busY + busH / 2 - 8} fontSize={14} fontWeight={600} fill="#fff" textAnchor="middle">Queue</text>
      <text x={busX + busW / 2} y={busY + busH / 2 + 12} fontSize={11} fill="#d1d5db" textAnchor="middle">Vercel Queues</text>
      <text x={busX + busW / 2} y={busY + busH / 2 + 27} fontSize={11} fill="#d1d5db" textAnchor="middle">no lost events</text>

      {/* sync layer */}
      <rect x={syncX} y={busY} width={syncW} height={busH} rx={14} fill="#ffffff" stroke="#0a0a0a" strokeWidth={1.4} />
      <text x={syncX + syncW / 2} y={busY + busH / 2 - 8} fontSize={14} fontWeight={600} fill="#0a0a0a" textAnchor="middle">Sync layer</text>
      <text x={syncX + syncW / 2} y={busY + busH / 2 + 12} fontSize={11} fill="#6b7280" textAnchor="middle">one write,</text>
      <text x={syncX + syncW / 2} y={busY + busH / 2 + 27} fontSize={11} fill="#6b7280" textAnchor="middle">every system</text>

      {TRIGGERS.map((b, i) => arrow(b.x + b.w, b.y + b.h / 2, busX, b.y + b.h / 2, `t${i}`))}
      {AGENTS.map((b, i) => arrow(busX + busW, b.y + b.h / 2, b.x, b.y + b.h / 2, `a${i}`))}
      {AGENTS.map((b, i) => arrow(b.x + b.w, b.y + b.h / 2, syncX, b.y + b.h / 2, `s${i}`))}
      {OUTPUTS.map((b, i) => arrow(syncX + syncW, b.y + b.h / 2, b.x, b.y + b.h / 2, `o${i}`))}

      {[...TRIGGERS, ...AGENTS, ...OUTPUTS].map((b) => <Node key={b.title} b={b} />)}

      {/* data + guardrails */}
      <rect x={20} y={404} width={1060} height={50} rx={12} fill="#ffffff" stroke="#e5e7eb" />
      <text x={40} y={426} fontSize={13} fontWeight={600} fill="#0a0a0a">Postgres (Neon)</text>
      <text x={40} y={443} fontSize={12} fill="#6b7280">jobs · candidates · transcripts · answers with evidence quotes · summaries · audit log</text>
      <text x={600} y={426} fontSize={13} fontWeight={600} fill="#0a0a0a">Guardrails</text>
      <text x={600} y={443} fontSize={12} fill="#6b7280">quote-or-null · human edits win · rules in code, not the LLM · 5% QA sampling</text>

      {/* legend */}
      <rect x={20} y={470} width={14} height={14} rx={3} fill="#eef2ff" stroke="#4f46e5" />
      <text x={40} y={481} fontSize={12} fill="#6b7280">built in the prototype</text>
      <rect x={200} y={470} width={14} height={14} rx={3} fill="#fff" stroke="#d1d5db" strokeDasharray="4 3" />
      <text x={220} y={481} fontSize={12} fill="#6b7280">next 2 weeks</text>

      {/* one-liners per column */}
      {[
        ["Triggers", "What starts work: a reply,", "a call, a schedule"],
        ["Queue", "Holds every event, so none", "is lost if a step fails"],
        ["Agents", "One Claude agent per job,", "each with its own checks"],
        ["Sync layer", "Writes each result once", "to every system"],
        ["Systems of record", "Where the team already", "works today"],
      ].map(([t, a, b], i) => {
        const w = 1060 / 5 - 8, x = 20 + i * (w + 10);
        return (
          <g key={t}>
            <rect x={x} y={500} width={w} height={74} rx={10} fill="#eef2ff" />
            <circle cx={x + 18} cy={520} r={10} fill="#4f46e5" />
            <text x={x + 18} y={524} fontSize={11} fontWeight={700} fill="#fff" textAnchor="middle">{i + 1}</text>
            <text x={x + 36} y={524} fontSize={12.5} fontWeight={700} fill="#0a0a0a">{t}</text>
            <text x={x + 14} y={546} fontSize={11.5} fill="#312e81">{a}</text>
            <text x={x + 14} y={562} fontSize={11.5} fill="#312e81">{b}</text>
          </g>
        );
      })}
    </svg>
  );
}
