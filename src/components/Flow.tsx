import { IconTile, type IconName } from "./icons";

type Step = { icon: IconName; title: string; text: string; manual?: boolean; pilot?: string; pilotText?: string };

/** Weekday's hiring flow, from client JD to client shortlist. */
const STEPS: Step[] = [
  { icon: "briefcase", title: "Client shares a JD", text: "Portal, LinkedIn or email" },
  { icon: "search", title: "Find candidates", text: "AI search over Weekday's database" },
  { icon: "send", title: "Outreach", text: "Email + WhatsApp sequences" },
  { icon: "chat", title: "“Interested”", text: "Candidate replies; resume often missing", pilotText: "Resume picked from replies and attached", manual: true, pilot: "Resume agent, scheduled" },
  { icon: "phone", title: "Phone screen", text: "Caller asks 15 IC questions, ~7 min", pilotText: "Scripted call, recorded and transcribed; AI fills the IC after", manual: true, pilot: "Call script, then IC fill" },
  { icon: "list", title: "Write-up", text: "Typed into dashboard and Airtable", pilotText: "Generated in the team template; caller checks it", manual: true, pilot: "Summary, status, QA" },
  { icon: "user", title: "To the client", text: "AM reviews and sends the profile" },
];

/** mode "today": manual steps flagged. mode "pilot": the steps Screenpilot takes over. */
export function StoryFlow({ mode }: { mode: "today" | "pilot" }) {
  return (
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
      {STEPS.map((s, i) => {
        const on = mode === "pilot" && s.pilot;
        const flag = mode === "today" && s.manual;
        return (
          <li
            key={s.title}
            className={`relative flex flex-col rounded-xl border p-3 ${on ? "border-gold bg-gold-soft" : flag ? "border-amber-300 bg-amber-50" : "border-line bg-white"}`}
          >
            <div className="flex items-center justify-between">
              <IconTile name={s.icon} tone={on ? "app" : flag ? "data" : "next"} size={32} />
              <span className="font-mono text-[11px] text-muted">{i + 1}</span>
            </div>
            <div className="mt-3 text-[15px] font-semibold leading-tight">{s.title}</div>
            <p className="mt-1 text-[13px] leading-snug text-neutral-600">{on && s.pilotText ? s.pilotText : s.text}</p>
            {flag && <span className="mt-auto pt-2 text-xs font-medium text-amber-700">Manual</span>}
            {on && <span className="mt-auto pt-2 text-xs font-semibold text-gold">{s.pilot}</span>}
          </li>
        );
      })}
    </ol>
  );
}
