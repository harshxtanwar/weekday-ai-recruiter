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
        <text key={i} x={x + 34} y={y + (title ? 42 : 24) + i * 16} fontSize={11} fill="#312e81">{l}</text>
      ))}
    </g>
  );
}

function FactRow({ y, x0, width, facts }: { y: number; x0: number; width: number; facts: string[][] }) {
  const gap = 8, w = (width - gap * (facts.length - 1)) / facts.length;
  return <>{facts.map((f, i) => <FactBox key={i} n={i + 1} x={x0 + i * (w + gap)} y={y} w={w} lines={f} />)}</>;
}

/* ----------------------------------------------------------------- HLD --- */

type Node = { x: number; y: number; w: number; h: number; icon: IconName; tone: Tone; title: string; lines: string[]; tech?: string[]; dark?: boolean };

function IconBox({ n }: { n: Node }) {
  return (
    <g>
      <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={12} fill={n.dark ? INK : "#fff"} stroke={n.dark ? INK : "#e5e7eb"} strokeWidth={1.2} />
      <SvgTile x={n.x + 12} y={n.y + 12} name={n.icon} tone={n.tone} size={30} />
      <text x={n.x + 52} y={n.y + 32} fontSize={15} fontWeight={600} fill={n.dark ? "#fff" : INK}>{n.title}</text>
      {n.lines.map((l, i) => (
        <text key={i} x={n.x + 14} y={n.y + 62 + i * 18} fontSize={12.5} fill={n.dark ? "#d1d5db" : "#374151"}>{l}</text>
      ))}
      {n.tech?.map((l, i) => (
        <text key={`t${i}`} x={n.x + 14} y={n.y + 66 + n.lines.length * 18 + i * 16} fontSize={11} fontFamily="monospace" fill={n.dark ? "#a5b4fc" : GOLD}>{l}</text>
      ))}
    </g>
  );
}

function Edge({ d, label, lx, ly }: { d: string; label?: string; lx?: number; ly?: number }) {
  return (
    <g>
      <path d={d} fill="none" stroke={LINE} strokeWidth={1.4} markerEnd="url(#ah)" />
      {label && <text x={lx} y={ly} fontSize={11.5} fill={MUTED} textAnchor="middle" paintOrder="stroke" stroke="#fff" strokeWidth={4}>{label}</text>}
    </g>
  );
}

export function HLD() {
  const browser: Node = { x: 16, y: 30, w: 230, h: 150, icon: "browser", tone: "client", title: "Caller's browser", lines: ["Queue, call screen, admin", "Speech → text, records audio"], tech: ["React (Next.js)", "Web Speech API", "MediaRecorder"] };
  const email: Node = { x: 16, y: 250, w: 230, h: 130, icon: "mail", tone: "ext", title: "Email inbox", lines: ["Candidate replies", "with a resume"], tech: ["inbound webhook → JSON", "POST /api/inbound/email"] };
  const pages: Node = { x: 300, y: 58, w: 340, h: 116, icon: "browser", tone: "app", title: "Screens", lines: ["Queue, call screen, admin view"], tech: ["/app · /app/c/[id] · /app/admin", "server-rendered pages"] };
  const api: Node = { x: 300, y: 186, w: 340, h: 124, icon: "server", tone: "app", title: "API", lines: ["Receives every click and email"], tech: ["/api/candidates/:id/prep · extract", "summary · audit · call · recordings", "/api/agents/resume-sweep"] };
  const svc: Node = { x: 300, y: 324, w: 340, h: 108, icon: "layers", tone: "app", title: "AI agents + rules", lines: ["Script, IC fill, summary, resumes"], tech: ["CandidateService · ScreeningAI", "ResumeAgent · domain/ rules"] };
  const pg: Node = { x: 704, y: 30, w: 210, h: 120, icon: "database", tone: "data", title: "Database", lines: ["Jobs, candidates, answers,", "calls, AI costs"], tech: ["Neon Postgres · 5 tables"] };
  const blob: Node = { x: 704, y: 166, w: 210, h: 120, icon: "file", tone: "data", title: "File storage", lines: ["Resume PDFs, call audio;", "private, served via the API"], tech: ["Vercel Blob"] };
  const claude: Node = { x: 704, y: 320, w: 210, h: 112, icon: "ai", tone: "ai", title: "Claude (AI)", lines: ["Writes script, fills", "answers, writes summary"], tech: ["claude-sonnet-5-5 · JSON"], dark: true };
  return (
    <svg viewBox="0 0 930 548" className="h-auto w-full" role="img" aria-label="High-level design">
      <Arrows />
      <rect x={284} y={14} width={372} height={430} rx={16} fill="#f9fafb" stroke="#d1d5db" strokeDasharray="6 4" />
      <text x={300} y={42} fontSize={13} fontWeight={700} fill={INK}>Screenpilot app</text>
      <text x={640} y={42} fontSize={11} fontFamily="monospace" fill={MUTED} textAnchor="end">Next.js on Vercel</text>
      {[browser, email, pages, api, svc, pg, blob, claude].map((n) => <IconBox key={n.title} n={n} />)}
      <Edge d="M246 100 H298" label="opens" lx={272} ly={93} />
      <Edge d="M246 160 C272 160 272 236 298 236" label="clicks, audio" lx={262} ly={200} />
      <Edge d="M246 310 C272 310 272 262 298 262" label="new email" lx={262} ly={300} />
      <Edge d="M470 310 V322" />
      <Edge d="M640 110 C672 110 672 86 702 86" label="read" lx={672} ly={96} />
      <Edge d="M640 350 C672 350 672 120 702 120" label="save" lx={672} ly={214} />
      <Edge d="M640 370 C672 370 672 226 702 226" label="files" lx={672} ly={280} />
      <Edge d="M640 400 H702" label="ask" lx={672} ly={394} />
      <Badge n={1} x={242} y={34} />
      <Badge n={2} x={636} y={190} />
      <Badge n={3} x={636} y={328} />
      <Badge n={4} x={910} y={324} />
      <Badge n={5} x={910} y={170} />
      <Badge n={6} x={652} y={18} />
      <FactRow y={462} x0={16} width={898} facts={[
        ["Speech-to-text runs", "in the browser: free"],
        ["Screens show data;", "the API does actions"],
        ["Agents use Claude;", "rules are plain code"],
        ["3 Claude calls per", "candidate, ~₹5 total"],
        ["Blob = the app's", "private file storage"],
        ["One app is enough", "for ~500 calls a day"],
      ]} />
    </svg>
  );
}

/* ------------------------------------------------------ call sequence --- */

const LANES = ["Caller's browser", "Screenpilot API", "Claude", "Database / files"];
const MSGS: { from: number; to: number; t: string }[] = [
  { from: 0, to: 1, t: "open candidate · POST /prep" },
  { from: 1, to: 2, t: "JD + resume → call script" },
  { from: 1, to: 3, t: "save script · candidates.prep" },
  { from: 0, to: 0, t: "speech → text, audio recorded · no AI" },
  { from: 0, to: 0, t: "caller ticks each script step" },
  { from: 0, to: 1, t: "end call · POST /recordings, /extract" },
  { from: 1, to: 3, t: "audio → Blob · recordings row" },
  { from: 1, to: 2, t: "whole transcript → answers + quotes (JSON)" },
  { from: 1, to: 1, t: "code: is each quote in the call?" },
  { from: 1, to: 0, t: "IC sheet filled · caller checks, edits" },
  { from: 1, to: 1, t: "right after: POST /summary (automatic)" },
  { from: 1, to: 2, t: "resume, JD, answers → fit, flags" },
  { from: 1, to: 1, t: "status set by the SOP rule" },
  { from: 1, to: 3, t: "save summary · events row" },
];
const PHASES: { from: number; to: number; title: string; lines: string[] }[] = [
  { from: 0, to: 2, title: "Before the call", lines: ["1 Claude call · ₹2"] },
  { from: 3, to: 4, title: "During the call", lines: ["No AI: nothing to pay"] },
  { from: 5, to: 9, title: "Call ends", lines: ["1 Claude call over the", "whole call · ₹1.6"] },
  { from: 10, to: 13, title: "Summary", lines: ["1 Claude call · ₹1.6", "status set by code"] },
];

export function LiveCallSequence() {
  const X = [100, 350, 590, 800], top = 50, step = 36, bottom = top + 30 + MSGS.length * step;
  const rowY = (i: number) => top + 20 + i * step;
  return (
    <svg viewBox={`0 0 1120 ${bottom + 20}`} className="h-auto w-full" role="img" aria-label="One call, step by step">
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

/* ------------------------------------------------- class diagram (LLD) --- */

type Cls = { x: number; y: number; w: number; name: string; lines: string[]; code?: string[]; dark?: boolean; h?: number };

function ClassBox({ c }: { c: Cls }) {
  const h = c.h ?? 44 + c.lines.length * 17 + (c.code?.length ?? 0) * 15;
  return (
    <g>
      <rect x={c.x} y={c.y} width={c.w} height={h} rx={10} fill={c.dark ? INK : "#fff"} stroke={c.dark ? INK : "#d1d5db"} strokeWidth={1.2} />
      <text x={c.x + 12} y={c.y + 22} fontSize={13.5} fontWeight={600} fontFamily="monospace" fill={c.dark ? "#fff" : INK}>{c.name}</text>
      {c.lines.map((m, i) => (
        <text key={m} x={c.x + 12} y={c.y + 42 + i * 17} fontSize={12} fill={c.dark ? "#d1d5db" : "#374151"}>{m}</text>
      ))}
      {c.code?.map((m, i) => (
        <text key={m} x={c.x + 12} y={c.y + 46 + c.lines.length * 17 + i * 15} fontSize={10.5} fontFamily="monospace" fill={c.dark ? "#a5b4fc" : GOLD}>{m}</text>
      ))}
    </g>
  );
}

export function ClassDiagram() {
  const col = (i: number) => 150 + i * 204;
  const layer = (y: number, label: string) => <text x={14} y={y} fontSize={11} fontWeight={600} fill={MUTED} letterSpacing={1}>{label}</text>;
  const routes: Cls = { x: 150, y: 20, w: 1000, name: "API routes", lines: ["Receive a click or an email → call one service → send back the result"], code: ["app/api/candidates/[id]/{prep, extract, summary, audit, call, recordings}/route.ts · app/api/inbound/email · app/api/agents/resume-sweep"] };
  const svc: Cls[] = [
    { x: col(0), y: 118, w: 184, name: "CandidateService", lines: ["Runs each step of a", "screen"], code: ["create() prep()", "extract() summarize()", "setStatus()"] },
    { x: col(1), y: 118, w: 184, name: "ResumeAgent", lines: ["Finds the newest", "resume, attaches it"], code: ["parse(email)", "handle(email)", "sweep()"] },
    { x: col(2), y: 118, w: 184, name: "MetricsService", lines: ["Screens, conversion,", "quality per caller"], code: ["forCaller(name)", "team()"] },
    { x: col(3), y: 118, w: 184, name: "Rules (domain/)", lines: ["Plain code, no AI,", "unit tested"], code: ["renderWriteUp()", "hikePercent()", "sopStatus() · quote check"] },
    { x: col(4), y: 118, w: 184, name: "ScreeningAI", lines: ["Only class calling", "Claude; logs cost"], code: ["prep() extract()", "summarize() audit()", "→ AiUsageRepository"], dark: true },
  ];
  const data: Cls[] = [
    { x: col(0), y: 262, w: 184, name: "CandidateRepo", lines: ["Reads, saves candidates"], code: ["list() get() setAnswers()"] },
    { x: col(1), y: 262, w: 184, name: "JobRepository", lines: ["Reads, saves jobs"], code: ["list() get() create()"] },
    { x: col(2), y: 262, w: 184, name: "EventLog · Recordings", lines: ["Actions, audio rows"], code: ["log() · RecordingRepo"] },
    { x: col(3), y: 262, w: 184, name: "FileStore", lines: ["PDFs and audio"], code: ["save() read() respond()"] },
  ];
  const store = [
    { x: col(0), w: 592, t: "Database (Postgres)" },
    { x: col(3), w: 184, t: "File storage (Blob)" },
    { x: col(4), w: 184, t: "Claude (AI)" },
  ];
  return (
    <svg viewBox="0 0 1160 656" className="h-auto w-full" role="img" aria-label="Code structure: routes, services, repositories, storage">
      <Arrows />
      {layer(52, "ROUTES")}
      {layer(170, "SERVICES")}
      {layer(296, "DATA")}
      {layer(390, "STORAGE")}
      <ClassBox c={{ ...routes, h: 72 }} />
      {svc.map((c) => <ClassBox key={c.name} c={c} />)}
      {data.map((c) => <ClassBox key={c.name} c={c} />)}
      {store.map((s) => (
        <g key={s.t}>
          <rect x={s.x} y={366} width={s.w} height={40} rx={8} fill={s.t.startsWith("Claude") ? INK : "#f9fafb"} stroke={s.t.startsWith("Claude") ? INK : "#e5e7eb"} />
          <text x={s.x + s.w / 2} y={391} fontSize={13} fontWeight={600} fill={s.t.startsWith("Claude") ? "#fff" : INK} textAnchor="middle">{s.t}</text>
        </g>
      ))}
      {[242, 446, 650].map((x) => <line key={`r${x}`} x1={x} y1={92} x2={x} y2={116} stroke={LINE} markerEnd="url(#ah)" />)}
      {[242, 446, 650].map((x) => <line key={`s${x}`} x1={x} y1={240} x2={x} y2={260} stroke={LINE} markerEnd="url(#ah)" />)}
      {[242, 446, 650].map((x) => <line key={x} x1={x} y1={340} x2={x} y2={364} stroke={LINE} markerEnd="url(#ah)" />)}
      <line x1={854} y1={340} x2={854} y2={364} stroke={LINE} markerEnd="url(#ah)" />
      <line x1={1058} y1={225} x2={1058} y2={364} stroke={LINE} markerEnd="url(#ah)" />
      <text x={1066} y={300} fontSize={11.5} fill={MUTED}>prompts</text>
      <text x={1150} y={428} fontSize={11.5} fill={MUTED} textAnchor="end">server/container.ts connects every class once</text>
      <Badge n={1} x={1146} y={24} />
      <Badge n={2} x={330} y={122} />
      <Badge n={3} x={1146} y={122} />
      <Badge n={4} x={330} y={266} />
      <Badge n={5} x={942} y={122} />
      <FactRow y={444} x0={14} width={1136} facts={[
        ["Routes: the front door.", "No logic, one call each."],
        ["Services: the steps of", "a screen, one class each."],
        ["One place for AI: change", "the model in one line."],
        ["Repositories: the only", "code touching the DB."],
        ["Rules are plain code,", "not AI; unit tested."],
      ]} />
      <text x={14} y={540} fontSize={11} fontWeight={600} fill={MUTED} letterSpacing={1}>WHAT HAPPENS WHEN…</text>
      {([
        ["The caller opens a candidate", ["CandidateService.prep()", "→ ScreeningAI.prep() · Sonnet", "→ call script saved on the candidate"]],
        ["The call ends", ["FileStore.save() keeps the audio", "→ ScreeningAI.extract() · Sonnet", "→ Rules: quote check → IC sheet"]],
        ["Right after the IC fill", ["ScreeningAI.summarize() · Sonnet", "→ Rules: sopStatus() sets status", "→ EventLog.log() for metrics"]],
        ["A candidate emails a resume", ["ResumeAgent.handle(email)", "→ newest PDF? FileStore.save()", "→ status moves on automatically"]],
      ] as [string, string[]][]).map(([t, lines], i) => {
        const w = (1136 - 3 * 10) / 4, x = 14 + i * (w + 10);
        return (
          <g key={t}>
            <rect x={x} y={552} width={w} height={92} rx={10} fill="#fff" stroke="#d1d5db" />
            <text x={x + 14} y={575} fontSize={12.5} fontWeight={700} fill={INK}>{t}</text>
            {lines.map((l, j) => <text key={j} x={x + 14} y={597 + j * 16} fontSize={11} fontFamily="monospace" fill={GOLD}>{l}</text>)}
          </g>
        );
      })}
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
      <Badge n={2} x={652} y={226} />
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
