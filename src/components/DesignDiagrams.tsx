// Diagrams for /design. Plain SVG so they render crisply and stay editable.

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

/* --------------------------------------------------------- 1. story flow --- */

type Step = { n: number; title: string; l1: string; l2: string; owner: "weekday" | "v1" | "next" };
const STEPS: Step[] = [
  { n: 1, title: "JD comes in", l1: "Client portal, LinkedIn", l2: "or email → role + AM questions", owner: "weekday" },
  { n: 2, title: "Source", l1: "AI search over Weekday's", l2: "candidate database", owner: "weekday" },
  { n: 3, title: "Outreach", l1: "Personalised email and", l2: "WhatsApp sequences", owner: "weekday" },
  { n: 4, title: "Candidate replies", l1: "“Interested” → status", l2: "Check with candidate", owner: "weekday" },
  { n: 5, title: "Queue", l1: "Assigned to a caller:", l2: "To be called", owner: "v1" },
  { n: 6, title: "Resume arrives", l1: "Emailed resume matched", l2: "and attached by the agent", owner: "v1" },
  { n: 7, title: "Prep", l1: "JD × resume → opener,", l2: "probes, gap question", owner: "v1" },
  { n: 8, title: "Live call", l1: "Record + transcribe, IC", l2: "fills itself, “Ask next”", owner: "v1" },
  { n: 9, title: "Wrap-up", l1: "Fit, flags, status,", l2: "write-up ready to paste", owner: "v1" },
  { n: 10, title: "AM → client", l1: "AM reviews summary,", l2: "sends profile to client", owner: "next" },
];

export function StoryFlow() {
  const W = 190, H = 96, GAP = 34, X0 = 20, Y1 = 46, Y2 = 210;
  const pos = (i: number) => (i < 5 ? { x: X0 + i * (W + GAP), y: Y1 } : { x: X0 + (9 - i) * (W + GAP), y: Y2 });
  const style = (o: Step["owner"]) =>
    o === "v1" ? { fill: GOLD_SOFT, stroke: GOLD, dash: undefined } : o === "weekday" ? { fill: "#ffffff", stroke: "#d1d5db", dash: undefined } : { fill: "#ffffff", stroke: "#d1d5db", dash: "5 4" };
  return (
    <svg viewBox="0 0 1100 360" className="h-auto w-full" role="img" aria-label="End-to-end flow from JD to client">
      <Arrows />
      {STEPS.slice(0, -1).map((s, i) => {
        const a = pos(i), b = pos(i + 1);
        if (i === 4) return <path key={i} d={`M${a.x + W / 2},${a.y + H} L${b.x + W / 2},${b.y}`} stroke={LINE} strokeWidth={1.3} fill="none" markerEnd="url(#ah)" />;
        return i < 4 ? (
          <line key={i} x1={a.x + W} y1={a.y + H / 2} x2={b.x} y2={b.y + H / 2} stroke={LINE} strokeWidth={1.3} markerEnd="url(#ah)" />
        ) : (
          <line key={i} x1={a.x} y1={a.y + H / 2} x2={b.x + W} y2={b.y + H / 2} stroke={LINE} strokeWidth={1.3} markerEnd="url(#ah)" />
        );
      })}
      {STEPS.map((s, i) => {
        const p = pos(i), st = style(s.owner);
        return (
          <g key={s.n}>
            <rect x={p.x} y={p.y} width={W} height={H} rx={12} fill={st.fill} stroke={st.stroke} strokeWidth={1.4} strokeDasharray={st.dash} />
            <text x={p.x + 14} y={p.y + 24} fontSize={12} fill={GOLD} fontFamily="monospace">{String(s.n).padStart(2, "0")}</text>
            <text x={p.x + 40} y={p.y + 24} fontSize={14} fontWeight={600} fill={INK}>{s.title}</text>
            <text x={p.x + 14} y={p.y + 52} fontSize={12} fill={MUTED}>{s.l1}</text>
            <text x={p.x + 14} y={p.y + 70} fontSize={12} fill={MUTED}>{s.l2}</text>
          </g>
        );
      })}
      <g fontSize={12} fill={MUTED}>
        <rect x={20} y={330} width={14} height={14} rx={3} fill="#fff" stroke="#d1d5db" />
        <text x={40} y={341}>Weekday today</text>
        <rect x={160} y={330} width={14} height={14} rx={3} fill={GOLD_SOFT} stroke={GOLD} />
        <text x={180} y={341}>Screenpilot v1 (built)</text>
        <rect x={340} y={330} width={14} height={14} rx={3} fill="#fff" stroke="#d1d5db" strokeDasharray="4 3" />
        <text x={360} y={341}>Next 2 weeks</text>
      </g>
    </svg>
  );
}

/* ----------------------------------------------------------------- 2. HLD --- */

function Box({ x, y, w, h, title, lines = [], fill = "#fff", stroke = "#d1d5db", titleColor = INK }: { x: number; y: number; w: number; h: number; title: string; lines?: string[]; fill?: string; stroke?: string; titleColor?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={12} fill={fill} stroke={stroke} strokeWidth={1.3} />
      <text x={x + 14} y={y + 24} fontSize={14} fontWeight={600} fill={titleColor}>{title}</text>
      {lines.map((l, i) => (
        <text key={i} x={x + 14} y={y + 46 + i * 18} fontSize={12} fill={titleColor === INK ? MUTED : "#d1d5db"}>{l}</text>
      ))}
    </g>
  );
}

function Label({ x, y, t, anchor = "middle" }: { x: number; y: number; t: string; anchor?: "middle" | "start" | "end" }) {
  return <text x={x} y={y} fontSize={11} fill={MUTED} textAnchor={anchor}>{t}</text>;
}

export function HLD() {
  return (
    <svg viewBox="0 0 1100 470" className="h-auto w-full" role="img" aria-label="High-level design">
      <Arrows />
      {/* browser */}
      <Box x={20} y={40} w={250} h={210} title="Recruiter's browser" lines={["Queue, candidate workspace", "Web Speech API → transcript", "MediaRecorder → call audio", "Resume viewer, audio player", "During a call: sends the", "transcript to the API every 20s"]} />
      <Box x={20} y={300} w={250} h={130} title="Email provider" lines={["resumes@… inbox (Postmark)", "Posts each email as JSON", "to the inbound webhook"]} />

      {/* vercel app */}
      <rect x={340} y={20} width={430} height={430} rx={16} fill="#f9fafb" stroke={INK} strokeWidth={1.3} />
      <text x={360} y={46} fontSize={13} fontWeight={700} fill={INK}>Vercel · one Next.js app (stateless)</text>
      <Box x={360} y={64} w={390} h={96} title="Pages (React Server Components)" lines={["/app queue · /app/c/[id] workspace · /app/new", "Read Postgres directly on the server"]} />
      <Box x={360} y={176} w={390} h={124} title="API route handlers (serverless functions)" lines={["candidates · prep · extract · summary · call", "recordings · resume · inbound/email", "Each request is independent: scales by", "running more function instances"]} />
      <Box x={360} y={316} w={390} h={118} title="lib/ (business logic)" lines={["ai.ts: 3 Claude calls, schemas, quote check", "ic.ts: IC template, hike %, write-up (no AI)", "inbound.ts: resume agent · db.ts · files.ts"]} />

      {/* data */}
      <Box x={840} y={40} w={240} h={120} title="Neon Postgres" lines={["jobs · candidates", "recordings · events", "serverless, pooled"]} />
      <Box x={840} y={180} w={240} h={110} title="Vercel Blob (private)" lines={["resume PDFs", "call recordings", "never public URLs"]} />
      <Box x={840} y={310} w={240} h={124} title="Claude API" lines={["claude-opus-5-5", "structured JSON outputs", "fallback model on refusal"]} fill={INK} stroke={INK} titleColor="#ffffff" />

      {/* arrows */}
      <line x1={270} y1={120} x2={360} y2={112} stroke={LINE} markerEnd="url(#ah)" />
      <Label x={315} y={108} t="HTTPS" />
      <line x1={270} y1={200} x2={360} y2={230} stroke={LINE} markerEnd="url(#ah)" />
      <Label x={315} y={206} t="JSON / audio" />
      <line x1={270} y1={365} x2={360} y2={270} stroke={LINE} markerEnd="url(#ah)" />
      <Label x={300} y={330} t="webhook" />
      <line x1={750} y1={112} x2={840} y2={100} stroke={LINE} markerEnd="url(#ah)" />
      <line x1={750} y1={238} x2={840} y2={110} stroke={LINE} markerEnd="url(#ah)" />
      <Label x={800} y={160} t="SQL" />
      <line x1={750} y1={250} x2={840} y2={235} stroke={LINE} markerEnd="url(#ah)" />
      <Label x={795} y={236} t="files" />
      <line x1={750} y1={375} x2={840} y2={372} stroke={LINE} markerEnd="url(#ah)" />
      <Label x={795} y={366} t="prompts" />
    </svg>
  );
}

/* ------------------------------------------------- 3. live call sequence --- */

const LANES = ["Recruiter (browser)", "API route", "Claude", "Postgres / Blob"];
const MSGS: { from: number; to: number; t: string }[] = [
  { from: 0, to: 0, t: "Start call: mic → Web Speech transcript + MediaRecorder" },
  { from: 0, to: 1, t: "POST /call {started}" },
  { from: 1, to: 3, t: "insert event call_started" },
  { from: 0, to: 1, t: "every 20s: POST /extract {transcript, answers}" },
  { from: 1, to: 2, t: "JD + IC fields + transcript → JSON (value + quote)" },
  { from: 2, to: 1, t: "answers with verbatim quotes" },
  { from: 1, to: 1, t: "code: quote in transcript? else ‘unverified’ · human edits win" },
  { from: 1, to: 3, t: "save transcript + answers" },
  { from: 1, to: 0, t: "IC sheet updates · ‘Ask next’ · missing list" },
  { from: 0, to: 1, t: "End call: POST /recordings (audio) + /call {ended}" },
  { from: 1, to: 3, t: "audio → Blob, row → recordings, event" },
  { from: 0, to: 1, t: "Wrap up: POST /summary" },
  { from: 1, to: 2, t: "resume + JD + answers + prior IC → fit, flags, status" },
  { from: 1, to: 3, t: "save summary · status change → event" },
];

export function LiveCallSequence() {
  const X = [110, 400, 690, 960], top = 50, step = 34, bottom = top + 30 + MSGS.length * step;
  return (
    <svg viewBox={`0 0 1100 ${bottom + 20}`} className="h-auto w-full" role="img" aria-label="Live call sequence diagram">
      <Arrows />
      {LANES.map((l, i) => (
        <g key={l}>
          <rect x={X[i] - 85} y={10} width={170} height={30} rx={8} fill={i === 2 ? INK : GOLD_SOFT} stroke={i === 2 ? INK : GOLD} />
          <text x={X[i]} y={30} fontSize={13} fontWeight={600} fill={i === 2 ? "#fff" : INK} textAnchor="middle">{l}</text>
          <line x1={X[i]} y1={40} x2={X[i]} y2={bottom} stroke="#e5e7eb" strokeDasharray="4 4" />
        </g>
      ))}
      {MSGS.map((m, i) => {
        const y = top + 20 + i * step;
        if (m.from === m.to) {
          const x = X[m.from];
          return (
            <g key={i}>
              <rect x={x - 6} y={y - 12} width={12} height={20} fill={GOLD} rx={3} />
              <text x={x + 14} y={y + 3} fontSize={12} fill={INK}>{m.t}</text>
            </g>
          );
        }
        const x1 = X[m.from], x2 = X[m.to];
        return (
          <g key={i}>
            <line x1={x1} y1={y} x2={x2 + (x2 > x1 ? -4 : 4)} y2={y} stroke={LINE} strokeWidth={1.3} markerEnd="url(#ah)" />
            <text x={(x1 + x2) / 2} y={y - 5} fontSize={11.5} fill={INK} textAnchor="middle">{m.t}</text>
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
  const domain: Cls = { x: 970, y: 120, w: 170, name: "domain/ (pure)", kind: "no I/O", methods: ["ic.ts: template,", " hikePercent, SOP rules", "evidence.ts: quote check", "talk-track.ts: progress", "→ unit tested"] };
  return (
    <svg viewBox="0 0 1160 420" className="h-auto w-full" role="img" aria-label="Code structure: routes, services, repositories, domain">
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
      <line x1={545} y1={222} x2={890} y2={370} stroke={LINE} strokeDasharray="4 3" markerEnd="url(#ah)" />
      <text x={1150} y={412} fontSize={10} fill={MUTED} textAnchor="end">container.ts wires every class once (dependency injection)</text>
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
      <text x={t.x + 12} y={t.y + 20} fontSize={13} fontWeight={700} fill={INK} fontFamily="monospace">{t.name}</text>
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
  const jobs: Table = { x: 20, y: 40, name: "jobs", cols: [["PK id", "serial"], ["company, role", "text"], ["location", "text"], ["jd", "text"], ["extra_questions", "jsonb"]] };
  const cand: Table = { x: 360, y: 20, name: "candidates", cols: [["PK id", "serial"], ["FK job_id", "→ jobs"], ["caller", "text"], ["name, email, phone", "text"], ["status", "1 of 9 SOP"], ["resume_path", "→ Blob"], ["prep", "jsonb · AI brief"], ["transcript", "text"], ["answers", "jsonb · value+quote"], ["summary", "jsonb · fit, flags"], ["audit", "jsonb · QA"], ["prior_ic", "text"]] };
  const rec: Table = { x: 720, y: 20, name: "recordings", cols: [["PK id", "serial"], ["FK candidate_id", "→ candidates"], ["path", "→ Blob"], ["duration_sec", "int"], ["source", "mic | demo"]] };
  const ev: Table = { x: 720, y: 190, name: "events", cols: [["PK id", "serial"], ["FK candidate_id", "→ candidates"], ["type", "call, status, resume…"], ["detail", "text"], ["created_at", "timestamptz"]] };
  const crow = (x: number, y: number) => (
    <g stroke={INK} strokeWidth={1.2}>
      <line x1={x} y1={y} x2={x - 10} y2={y - 6} />
      <line x1={x} y1={y} x2={x - 10} y2={y + 6} />
      <line x1={x} y1={y} x2={x - 10} y2={y} />
    </g>
  );
  return (
    <svg viewBox="0 0 990 330" className="h-auto w-full" role="img" aria-label="Database entity relationship diagram">
      <TableBox t={jobs} />
      <TableBox t={cand} w={280} />
      <TableBox t={rec} />
      <TableBox t={ev} />
      <line x1={270} y1={90} x2={360} y2={90} stroke={INK} strokeWidth={1.2} />
      {crow(360, 90)}
      <text x={315} y={82} fontSize={11} fill={MUTED} textAnchor="middle">1 → many</text>
      <line x1={640} y1={80} x2={720} y2={80} stroke={INK} strokeWidth={1.2} />
      {crow(720, 80)}
      <path d="M640,150 C680,150 680,250 720,250" stroke={INK} strokeWidth={1.2} fill="none" />
      {crow(720, 250)}
      <text x={20} y={250} fontSize={11.5} fill={MUTED}>Indexes: candidates(caller, status),</text>
      <text x={20} y={268} fontSize={11.5} fill={MUTED}>candidates(lower(email)), events(candidate_id, created_at)</text>
      <text x={20} y={300} fontSize={11.5} fill={MUTED}>Files (PDFs, audio) live in private Blob; rows store only the path.</text>
    </svg>
  );
}
