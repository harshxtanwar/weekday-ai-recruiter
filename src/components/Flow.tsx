import { IconTile, type IconName, type Tone } from "./icons";

type Step = { n: number; icon: IconName; tone: Tone; title: string; text: string };

const LANES: { label: string; note: string; steps: Step[] }[] = [
  {
    label: "Weekday today",
    note: "Existing systems",
    steps: [
      { n: 1, icon: "briefcase", tone: "ext", title: "JD comes in", text: "From the client's portal, LinkedIn or email. AM adds role-specific questions." },
      { n: 2, icon: "search", tone: "ext", title: "Source", text: "AI search over Weekday's candidate database." },
      { n: 3, icon: "send", tone: "ext", title: "Outreach", text: "Personalised email and WhatsApp sequences." },
      { n: 4, icon: "chat", tone: "ext", title: "Candidate replies", text: "“Interested” → status: Check with candidate." },
    ],
  },
  {
    label: "Screenpilot v1",
    note: "Built",
    steps: [
      { n: 5, icon: "queue", tone: "app", title: "Queue", text: "Assigned to a caller as “To be called”, with daily targets." },
      { n: 6, icon: "file", tone: "app", title: "Resume agent", text: "Watches campaign replies for PDFs and links. Attaches only a newer PDF; logs links. Runs on each reply; a sweep catches misses (every 3 h in production)." },
      { n: 7, icon: "list", tone: "app", title: "Call script", text: "From JD × resume: 15 IC questions, client questions, career gaps with dates." },
      { n: 8, icon: "phone", tone: "app", title: "Live call", text: "Recorded and transcribed; IC sheet fills every 20 s; next question shown." },
      { n: 9, icon: "check", tone: "app", title: "Wrap-up", text: "Fit score, flags, SOP status, write-up in the dashboard template." },
    ],
  },
  {
    label: "Admin",
    note: "Built",
    steps: [
      { n: 10, icon: "shield", tone: "ai", title: "QA & metrics", text: "Per caller: conversion, answers matching the call, contradictions, AI cost." },
      { n: 11, icon: "user", tone: "next", title: "AM → client", text: "AM reviews the summary and sends the profile. Next." },
    ],
  },
];

/** The end-to-end flow as responsive cards, grouped by who owns each step. */
export function FlowLanes() {
  return (
    <div className="space-y-5">
      {LANES.map((lane) => (
        <div key={lane.label}>
          <div className="mb-2 flex items-baseline gap-2">
            <span className="text-sm font-semibold">{lane.label}</span>
            <span className="text-xs text-muted">{lane.note}</span>
          </div>
          <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {lane.steps.map((s) => (
              <li key={s.n} className={`rounded-xl border bg-white p-3 ${s.tone === "next" ? "border-dashed border-neutral-300" : "border-line"}`}>
                <div className="flex items-center gap-2">
                  <IconTile name={s.icon} tone={s.tone} size={30} />
                  <div className="text-sm font-semibold leading-tight"><span className="mr-1 font-mono text-[11px] text-muted">{String(s.n).padStart(2, "0")}</span>{s.title}</div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-neutral-600">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}
