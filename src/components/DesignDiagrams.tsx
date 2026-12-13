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
