// Diagrams for /doc. Plain SVG so they render crisply and stay editable.
import { IconPaths, SvgTile, type IconName, type Tone } from "./icons";

const INK = "#0a0a0a", MUTED = "#6b7280", LINE = "#9ca3af", GOLD = "#4f46e5", GOLD_SOFT = "#eef2ff";

function Arrows() {
  return (
    <defs>
      <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill={LINE} />
      </marker>
    </defs>
  );
}


/** Numbered marker placed on a diagram element; matches a FactBox with the same number. */
function Badge({ n, x, y }: { n: number; x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={10} fill={GOLD} />
      <text x={x} y={y + 4} fontSize={11} fontWeight={700} fill="#fff" textAnchor="middle">{n}</text>
    </g>
  );
}

/** Key fact printed inside the diagram, next to its number. */
function FactBox({ n, x, y, w, lines, title }: { n: number; x: number; y: number; w: number; lines: string[]; title?: string }) {
  const h = 20 + (title ? 18 : 0) + lines.length * 16;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={GOLD_SOFT} />
      <Badge n={n} x={x + 18} y={y + 20} />
      {title && <text x={x + 36} y={y + 24} fontSize={12.5} fontWeight={700} fill={INK}>{title}</text>}
      {lines.map((l, i) => (
        <text key={i} x={x + 36} y={y + (title ? 42 : 24) + i * 16} fontSize={11.5} fill="#312e81">{l}</text>
      ))}
    </g>
  );
}

function FactRow({ y, x0, width, facts }: { y: number; x0: number; width: number; facts: string[][] }) {
  const gap = 8, w = (width - gap * (facts.length - 1)) / facts.length;
  return <>{facts.map((f, i) => <FactBox key={i} n={i + 1} x={x0 + i * (w + gap)} y={y} w={w} lines={f} />)}</>;
}

/* ----------------------------------------------------------------- HLD --- */

type Node = { x: number; y: number; w: number; h: number; icon: IconName; tone: Tone; title: string; lines: string[]; dark?: boolean };

function IconBox({ n }: { n: Node }) {
  return (
    <g>
      <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={12} fill={n.dark ? INK : "#fff"} stroke={n.dark ? INK : "#e5e7eb"} strokeWidth={1.2} />
      <SvgTile x={n.x + 12} y={n.y + 12} name={n.icon} tone={n.tone} size={30} />
      <text x={n.x + 52} y={n.y + 32} fontSize={14} fontWeight={600} fill={n.dark ? "#fff" : INK}>{n.title}</text>
      {n.lines.map((l, i) => (
        <text key={i} x={n.x + 14} y={n.y + 62 + i * 18} fontSize={12} fill={n.dark ? "#d1d5db" : MUTED}>{l}</text>
      ))}
    </g>
  );
}

function Edge({ d, label, lx, ly }: { d: string; label?: string; lx?: number; ly?: number }) {
  return (
    <g>
      <path d={d} fill="none" stroke={LINE} strokeWidth={1.4} markerEnd="url(#ah)" />
      {label && <text x={lx} y={ly} fontSize={11} fill={MUTED} textAnchor="middle" paintOrder="stroke" stroke="#fff" strokeWidth={4}>{label}</text>}
    </g>
  );
}

export function HLD() {
  const browser: Node = { x: 16, y: 40, w: 210, h: 150, icon: "browser", tone: "client", title: "Caller's browser", lines: ["Queue, call screen, admin", "Speech-to-text (Web Speech)", "Call recording (MediaRecorder)"] };
  const email: Node = { x: 16, y: 240, w: 210, h: 120, icon: "mail", tone: "ext", title: "Email inbox", lines: ["Candidate replies with", "resume → JSON webhook"] };
  const pages: Node = { x: 290, y: 66, w: 340, h: 88, icon: "browser", tone: "app", title: "Pages (server-rendered)", lines: ["/app · /app/c/[id] · /app/admin · /doc"] };
  const api: Node = { x: 290, y: 168, w: 340, h: 106, icon: "server", tone: "app", title: "API routes (serverless)", lines: ["prep · extract · summary · audit · call", "recordings · inbound/email · resume-sweep"] };
  const svc: Node = { x: 290, y: 288, w: 340, h: 106, icon: "layers", tone: "app", title: "Services + domain rules", lines: ["CandidateService · ScreeningAI · ResumeAgent", "Metrics · IC rules, quote check (tested)"] };
  const pg: Node = { x: 700, y: 30, w: 204, h: 112, icon: "database", tone: "data", title: "Postgres (Neon)", lines: ["jobs · candidates", "recordings · events · ai_calls"] };
  const blob: Node = { x: 700, y: 162, w: 204, h: 112, icon: "file", tone: "data", title: "Blob (private)", lines: ["Resume PDFs", "Call recordings"] };
  const claude: Node = { x: 700, y: 294, w: 204, h: 112, icon: "ai", tone: "ai", title: "Claude API", lines: ["claude-opus-5-5", "Structured JSON outputs"], dark: true };
  return (
    <svg viewBox="0 0 920 520" className="h-auto w-full" role="img" aria-label="High-level design">
      <Arrows />
      <rect x={272} y={18} width={376} height={394} rx={16} fill="#f9fafb" stroke="#d1d5db" strokeDasharray="6 4" />
      <text x={292} y={46} fontSize={13} fontWeight={700} fill={INK}>Vercel · one Next.js app</text>
      <text x={628} y={46} fontSize={11} fill={MUTED} textAnchor="end">stateless, auto-scaling</text>
      {[browser, email, pages, api, svc, pg, blob, claude].map((n) => <IconBox key={n.title} n={n} />)}
      <Edge d="M226 100 H288" label="HTTPS" lx={257} ly={93} />
      <Edge d="M226 150 C258 150 258 210 288 210" label="JSON, audio" lx={252} ly={176} />
      <Edge d="M226 300 C258 300 258 240 288 240" label="webhook" lx={252} ly={292} />
      <Edge d="M630 110 C666 110 666 86 698 86" label="SQL" lx={664} ly={96} />
      <Edge d="M630 340 C666 340 666 210 698 210" label="files" lx={664} ly={262} />
      <Edge d="M630 370 H698" label="prompts" lx={664} ly={364} />
      <Badge n={1} x={222} y={44} />
      <Badge n={2} x={626} y={172} />
      <Badge n={3} x={626} y={292} />
      <Badge n={4} x={900} y={298} />
      <Badge n={5} x={900} y={166} />
      <Badge n={6} x={644} y={22} />
      <FactRow y={436} x0={16} width={888} facts={[
        ["Speech-to-text and", "recording: in browser"],
        ["Routes parse, then", "call one service"],
        ["Hike %, status: plain", "code, unit tested"],
        ["Each Claude call logs", "tokens, cost, time"],
        ["Files private; rows", "store only the path"],
        ["One app is enough", "for ~500 calls a day"],
      ]} />
    </svg>
  );
}

/* ------------------------------------------------- 3. live call sequence --- */

const LANES = ["Recruiter (browser)", "API route", "Claude", "Postgres / Blob"];
const PHASES: { from: number; to: number; title: string; lines: string[] }[] = [
  { from: 0, to: 2, title: "Call starts", lines: ["Browser transcribes", "and records"] },
  { from: 3, to: 8, title: "Every 20 s", lines: ["Claude returns answers", "with quotes; code checks", "each quote; caller edits win"] },
  { from: 9, to: 10, title: "Call ends", lines: ["Audio saved to Blob"] },
  { from: 11, to: 13, title: "Wrap-up", lines: ["Fit, flags; status set", "by the SOP rule in code"] },
];
const MSGS: { from: number; to: number; t: string }[] = [
  { from: 0, to: 0, t: "Start call: mic → Web Speech transcript + MediaRecorder" },
  { from: 0, to: 1, t: "POST /call {started}" },
  { from: 1, to: 3, t: "insert event call_started" },
  { from: 0, to: 1, t: "every 20s: POST /extract {transcript}" },
  { from: 1, to: 2, t: "transcript + IC fields → JSON" },
  { from: 2, to: 1, t: "answers with verbatim quotes" },
  { from: 1, to: 1, t: "code: quote in transcript? caller edits win" },
  { from: 1, to: 3, t: "save transcript + answers" },
  { from: 1, to: 0, t: "IC sheet updates · ‘Say next’ · missing list" },
  { from: 0, to: 1, t: "End call: POST /recordings (audio) + /call {ended}" },
  { from: 1, to: 3, t: "audio → Blob, row → recordings, event" },
  { from: 0, to: 1, t: "Wrap up: POST /summary" },
  { from: 1, to: 2, t: "resume, JD, answers → fit, flags" },
  { from: 1, to: 3, t: "save summary · status change → event" },
];

export function LiveCallSequence() {
  const X = [100, 350, 590, 800], top = 50, step = 36, bottom = top + 30 + MSGS.length * step;
  const rowY = (i: number) => top + 20 + i * step;
  return (
    <svg viewBox={`0 0 1120 ${bottom + 20}`} className="h-auto w-full" role="img" aria-label="Live call sequence diagram">
      <Arrows />
      {PHASES.map((p, i) => (
        <g key={p.title}>
          <rect x={8} y={rowY(p.from) - 20} width={892} height={(p.to - p.from + 1) * step + 6} rx={8} fill={i % 2 ? "#ffffff" : "#f9fafb"} />
          <FactBox n={i + 1} x={908} y={rowY(p.from) - 20} w={206} title={p.title} lines={p.lines} />
        </g>
      ))}
      {LANES.map((l, i) => (
        <g key={l}>
          <rect x={X[i] - 85} y={10} width={170} height={30} rx={8} fill={i === 2 ? INK : GOLD_SOFT} stroke={i === 2 ? INK : GOLD} />
          <text x={X[i]} y={30} fontSize={13} fontWeight={600} fill={i === 2 ? "#fff" : INK} textAnchor="middle">{l}</text>
          <line x1={X[i]} y1={40} x2={X[i]} y2={bottom} stroke="#e5e7eb" strokeDasharray="4 4" />
        </g>
      ))}
      {MSGS.map((m, i) => {
        const y = rowY(i);
        if (m.from === m.to) {
          const x = X[m.from];
          return (
            <g key={i}>
              <rect x={x - 6} y={y - 12} width={12} height={20} fill={GOLD} rx={3} />
              <text x={x + 14} y={y + 4} fontSize={13} fill={INK}>{m.t}</text>
            </g>
          );
        }
        const x1 = X[m.from], x2 = X[m.to];
        return (
          <g key={i}>
            <line x1={x1} y1={y} x2={x2 + (x2 > x1 ? -4 : 4)} y2={y} stroke={LINE} strokeWidth={1.3} markerEnd="url(#ah)" />
            <text x={(x1 + x2) / 2} y={y - 6} fontSize={12.5} fill={INK} textAnchor="middle">{m.t}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------- 4. class diagram (LLD) --- */

type Cls = { x: number; y: number; w: number; name: string; kind: string; methods: string[]; dark?: boolean };

function ClassBox({ c }: { c: Cls }) {
  const h = 34 + c.methods.length * 17 + 10;
  return (
    <g>
      <rect x={c.x} y={c.y} width={c.w} height={h} rx={10} fill={c.dark ? INK : "#fff"} stroke={c.dark ? INK : "#d1d5db"} strokeWidth={1.2} />
      <text x={c.x + 12} y={c.y + 20} fontSize={13} fontWeight={600} fill={c.dark ? "#fff" : INK}>{c.name}</text>
      <text x={c.x + c.w - 12} y={c.y + 20} fontSize={10} fill={c.dark ? "#d1d5db" : MUTED} textAnchor="end">{c.kind}</text>
      <line x1={c.x} y1={c.y + 30} x2={c.x + c.w} y2={c.y + 30} stroke={c.dark ? "#374151" : "#e5e7eb"} />
      {c.methods.map((m, i) => (
        <text key={m} x={c.x + 12} y={c.y + 47 + i * 17} fontSize={11} fontFamily="monospace" fill={c.dark ? "#e5e7eb" : "#374151"}>{m}</text>
      ))}
    </g>
  );
}

export function ClassDiagram() {
  const layer = (y: number, label: string) => (
    <text x={14} y={y} fontSize={11} fontWeight={600} fill={MUTED} letterSpacing={1}>{label}</text>
  );
  const api: Cls = { x: 150, y: 20, w: 800, name: "app/api/**/route.ts", kind: "thin HTTP handlers", methods: ["parse request → call one service method → JSON (errors mapped in server/http.ts)"] };
  const svc: Cls[] = [
    { x: 150, y: 120, w: 250, name: "CandidateService", kind: "use cases", methods: ["create()  prep()  extract()", "summarize()  audit()", "setStatus()  callStarted/Ended()", "saveRecording()"] },
    { x: 420, y: 120, w: 250, name: "ScreeningAI", kind: "only Claude caller", methods: ["prep(job, resume): Prep", "extract(…): Answers", "summarize(…): Summary", "audit(answers, transcript)"], dark: true },
    { x: 690, y: 120, w: 260, name: "ResumeAgent · MetricsService", kind: "", methods: ["ResumeAgent.handle(email)", "ResumeAgent.parse(webhook)", "Metrics.forCaller(name)", "Metrics.team()"] },
  ];
  const repos: Cls[] = [
    { x: 150, y: 270, w: 190, name: "CandidateRepository", kind: "", methods: ["list()  get()  create()", "setStatus/Answers/…()"] },
    { x: 355, y: 270, w: 150, name: "JobRepository", kind: "", methods: ["list()  get()", "create()"] },
    { x: 520, y: 270, w: 140, name: "EventLog", kind: "", methods: ["log()", "forCandidate()"] },
    { x: 675, y: 270, w: 140, name: "RecordingRepo", kind: "", methods: ["create()", "forCandidate()"] },
    { x: 830, y: 270, w: 120, name: "FileStore", kind: "", methods: ["save()  read()", "respond()"] },
  ];
  const domain: Cls = { x: 966, y: 120, w: 184, name: "domain/ (pure)", kind: "no I/O", methods: ["ic.ts: template,", " hikePercent, SOP rules", "evidence.ts: quote check", "talk-track.ts: progress", "→ unit tested"] };
  return (
    <svg viewBox="0 0 1160 500" className="h-auto w-full" role="img" aria-label="Code structure: routes, services, repositories, domain">
      <Arrows />
      {layer(42, "HTTP")}
      {layer(142, "SERVICES")}
      {layer(292, "DATA")}
      {layer(392, "INFRA")}
      <ClassBox c={api} />
      {svc.map((c) => <ClassBox key={c.name} c={c} />)}
      {repos.map((c) => <ClassBox key={c.name} c={c} />)}
      <ClassBox c={domain} />
      <line x1={550} y1={71} x2={550} y2={118} stroke={LINE} markerEnd="url(#ah)" />
      <line x1={275} y1={210} x2={275} y2={268} stroke={LINE} markerEnd="url(#ah)" />
      <line x1={400} y1={170} x2={418} y2={170} stroke={LINE} markerEnd="url(#ah)" />
      <line x1={820} y1={210} x2={820} y2={268} stroke={LINE} markerEnd="url(#ah)" />
      <line x1={950} y1={175} x2={968} y2={175} stroke={LINE} strokeDasharray="4 3" markerEnd="url(#ah)" />
      {[["Neon Postgres", 150, 470], ["Vercel Blob (private)", 640, 180], ["Claude API", 840, 110]].map(([t, x, w]) => (
        <g key={t as string}>
          <rect x={x as number} y={372} width={w as number} height={32} rx={8} fill="#f9fafb" stroke="#e5e7eb" />
          <text x={(x as number) + (w as number) / 2} y={393} fontSize={12} fill={INK} textAnchor="middle">{t}</text>
        </g>
      ))}
      <line x1={545} y1={300 + 40} x2={545} y2={370} stroke={LINE} markerEnd="url(#ah)" />
      <line x1={890} y1={330} x2={730} y2={370} stroke={LINE} markerEnd="url(#ah)" />
      <text x={1150} y={424} fontSize={11} fill={MUTED} textAnchor="end">container.ts wires every class once (dependency injection)</text>
      <Badge n={1} x={946} y={24} />
      <Badge n={2} x={666} y={124} />
      <Badge n={3} x={1146} y={124} />
      <Badge n={4} x={336} y={274} />
      <Badge n={5} x={800} y={420} />
      <FactRow y={440} x0={14} width={1136} facts={[
        ["One route calls", "one service method"],
        ["Only class that calls", "Claude; checks the schema"],
        ["Rules in pure code,", "covered by unit tests"],
        ["Only place that", "writes candidate SQL"],
        ["Swap the DB or the AI", "by changing one line"],
      ]} />
    </svg>
  );
}

/* ------------------------------------------------ 5. ER diagram ---- */

type Table = { x: number; y: number; name: string; cols: [string, string][] };

function TableBox({ t, w = 250 }: { t: Table; w?: number }) {
  return (
    <g>
      <rect x={t.x} y={t.y} width={w} height={34 + t.cols.length * 20 + 6} rx={10} fill="#fff" stroke="#d1d5db" />
      <rect x={t.x} y={t.y} width={w} height={30} rx={10} fill={GOLD_SOFT} />
      <rect x={t.x} y={t.y + 20} width={w} height={10} fill={GOLD_SOFT} />
      <g transform={`translate(${t.x + 10} ${t.y + 7}) scale(0.67)`} fill="none" stroke={GOLD} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        <IconPaths name="database" />
      </g>
      <text x={t.x + 32} y={t.y + 20} fontSize={13} fontWeight={700} fill={INK} fontFamily="monospace">{t.name}</text>
      {t.cols.map(([c, type], i) => (
        <g key={c}>
          <text x={t.x + 12} y={t.y + 50 + i * 20} fontSize={11.5} fontFamily="monospace" fill={c.startsWith("PK") || c.startsWith("FK") ? GOLD : INK}>{c}</text>
          <text x={t.x + w - 12} y={t.y + 50 + i * 20} fontSize={11} fill={MUTED} textAnchor="end">{type}</text>
        </g>
      ))}
    </g>
  );
}

export function ERDiagram() {
  const jobs: Table = { x: 20, y: 36, name: "jobs", cols: [["PK id", "serial"], ["company, role", "text"], ["location", "text"], ["jd", "text"], ["extra_questions", "jsonb"]] };
  const cand: Table = { x: 360, y: 20, name: "candidates", cols: [["PK id", "serial"], ["FK job_id", "→ jobs"], ["caller", "text"], ["name, email, phone", "text"], ["status", "1 of 9 SOP"], ["resume_path", "→ Blob"], ["prep", "jsonb · AI brief"], ["transcript", "text"], ["answers", "jsonb · value+quote"], ["summary", "jsonb · fit, flags"], ["audit", "jsonb · QA"], ["prior_ic", "text"]] };
  const rec: Table = { x: 720, y: 20, name: "recordings", cols: [["PK id", "serial"], ["FK candidate_id", "→ candidates"], ["path", "→ Blob"], ["duration_sec", "int"], ["source", "mic | demo"]] };
  const ev: Table = { x: 720, y: 190, name: "events", cols: [["PK id", "serial"], ["FK candidate_id", "→ candidates"], ["type", "call, status, resume…"], ["detail", "text"], ["created_at", "timestamptz"]] };
  const ai: Table = { x: 720, y: 350, name: "ai_calls", cols: [["PK id", "serial"], ["FK candidate_id", "→ candidates"], ["step", "prep, extract…"], ["input/output_tokens", "int"], ["cost_usd", "numeric"]] };
  const crow = (x: number, y: number) => (
    <g stroke={INK} strokeWidth={1.2}>
      <line x1={x} y1={y} x2={x - 10} y2={y - 6} />
      <line x1={x} y1={y} x2={x - 10} y2={y + 6} />
      <line x1={x} y1={y} x2={x - 10} y2={y} />
    </g>
  );
  return (
    <svg viewBox="0 0 990 500" className="h-auto w-full" role="img" aria-label="Database entity relationship diagram">
      <text x={20} y={16} fontSize={11} fill={MUTED}>1 job → many candidates → many recordings, events, AI calls</text>
      <TableBox t={jobs} />
      <TableBox t={cand} w={280} />
      <TableBox t={rec} />
      <TableBox t={ev} />
      <TableBox t={ai} />
      <line x1={270} y1={90} x2={360} y2={90} stroke={INK} strokeWidth={1.2} />
      {crow(360, 90)}
      <text x={315} y={82} fontSize={11} fill={MUTED} textAnchor="middle">1 → many</text>
      <line x1={640} y1={80} x2={720} y2={80} stroke={INK} strokeWidth={1.2} />
      {crow(720, 80)}
      <path d="M640,150 C680,150 680,250 720,250" stroke={INK} strokeWidth={1.2} fill="none" />
      {crow(720, 250)}
      <path d="M640,170 C690,170 680,410 720,410" stroke={INK} strokeWidth={1.2} fill="none" />
      {crow(720, 410)}
      <Badge n={1} x={266} y={44} />
      <Badge n={2} x={636} y={226} />
      <Badge n={3} x={966} y={194} />
      <Badge n={4} x={966} y={354} />
      <Badge n={5} x={966} y={24} />
      <FactBox n={1} x={20} y={200} w={300} lines={["One row per client role", "JD + the client's extra questions"]} />
      <FactBox n={2} x={20} y={260} w={300} lines={["Each answer stores its value", "and the quote it came from"]} />
      <FactBox n={3} x={20} y={320} w={300} lines={["Every action is logged; feeds the", "timeline and the daily metrics"]} />
      <FactBox n={4} x={20} y={380} w={300} lines={["Tokens and cost of each Claude call", "→ AI cost per candidate, per caller"]} />
      <FactBox n={5} x={20} y={440} w={300} lines={["Audio and PDFs live in Blob;", "rows hold only the path"]} />
    </svg>
  );
}
