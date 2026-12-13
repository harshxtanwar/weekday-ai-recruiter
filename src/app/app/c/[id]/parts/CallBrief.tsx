"use client";

import { useState } from "react";
import { currentStep, trackProgress } from "@/domain/talk-track";
import type { ScreenState } from "../useScreen";
import { Panel, Pill, Tabs, Thinking, fmtTime } from "./ui";

type Tab = "script" | "resume" | "jd";

/** Left column: the call script (talk track), the resume and the JD. */
export function CallBrief({ s, caller }: { s: ScreenState; caller: string }) {
  const [tab, setTab] = useState<Tab>("script");
  const { c } = s;
  return (
    <Panel title="Before & during the call" right={<Tabs value={tab} onChange={setTab} options={[["script", "Script"], ["resume", s.hasResume ? "Resume" : "Resume (missing)"], ["jd", "JD"]]} />}>
      {tab === "script" && <Script s={s} caller={caller} />}
      {tab === "resume" && <ResumeView s={s} />}
      {tab === "jd" && (
        <div className="text-sm">
          <p className="font-medium">{c.job.role} · {c.job.company}</p>
          <p className="text-xs text-muted">{c.job.location}</p>
          <pre className="mt-3 max-h-[560px] overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-neutral-700">{c.job.jd}</pre>
          {c.prior_ic && (
            <div className="mt-4 rounded-lg bg-amber-50 p-3">
              <div className="text-xs font-medium text-amber-900">Previous IC by another recruiter</div>
              <pre className="mt-1 whitespace-pre-wrap font-sans text-xs text-amber-900/80">{c.prior_ic}</pre>
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}

function Script({ s, caller }: { s: ScreenState; caller: string }) {
  const p = s.c.prep;
  if (!p) {
    if (s.busy === "prep") return <Thinking text={s.hasResume ? "Reading the resume against the JD… (about 20 s)" : "Writing the script from the JD… (about 20 s)"} />;
    return (
      <div className="space-y-3">
        {!s.hasResume && <ResumeWaiting s={s} />}
        {s.callStarted && <p className="text-sm text-muted">This call already happened; the transcript and IC sheet are on the right. A script helps only for a call back.</p>}
        <button onClick={s.prep} className={s.callStarted ? "btn-ghost" : "btn-gold"}>{s.hasResume ? "Write the call script" : "Write the call script from the JD"}</button>
      </div>
    );
  }

  const steps = p.talkTrack ?? [];
  const states = trackProgress(p, s.answers, s.c.job.extra_questions).map((st, i) => (s.ticked.includes(i) ? "done" : st));
  const now = s.callStarted ? currentStep(states) : -1;

  return (
    <div className="space-y-4 text-sm">
      <p className="leading-relaxed text-neutral-700">{p.snapshot.oneLiner}</p>
      {p.gaps.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {p.gaps.map((g) => <Pill key={g.issue}>⚑ {g.issue}</Pill>)}
        </div>
      )}
      <ol className="space-y-1">
        <Step n={0} state={s.callStarted ? "done" : "todo"} active={!s.callStarted} text={p.opener.replace(/\{caller\}|<[^>]*>/gi, caller)} />
        {steps.map((st, i) => (
          <Step key={i} n={i + 1} state={states[i]} active={i === now} text={st.say} onClick={s.callStarted ? () => s.tick(i) : undefined} />
        ))}
      </ol>
      <button onClick={s.prep} disabled={!!s.busy} className="text-xs text-muted hover:text-ink">↻ Rewrite script</button>
    </div>
  );
}

function Step({ n, text, state, active, onClick }: { n: number; text: string; state: "done" | "partial" | "todo"; active: boolean; onClick?: () => void }) {
  const dot = state === "done" ? "bg-emerald-500 text-white" : state === "partial" ? "bg-amber-400 text-white" : "bg-neutral-100 text-muted";
  return (
    <li onClick={onClick} className={`flex gap-3 rounded-lg p-2 ${onClick ? "cursor-pointer hover:bg-neutral-50" : ""} ${active ? "bg-gold-soft ring-1 ring-gold/30" : ""} ${state === "done" && !active ? "opacity-60" : ""}`}>
      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-semibold ${dot}`}>{state === "done" ? "✓" : n}</span>
      <span className="leading-relaxed">{text}</span>
    </li>
  );
}

function ResumeView({ s }: { s: ScreenState }) {
  const { c } = s;
  if (c.resume_path)
    return (
      <div>
        <div className="mb-2 flex justify-between text-xs text-muted">
          <span>{c.resume_source === "email" ? "Received by email" : c.resume_source === "uploaded" ? "Uploaded" : "From campaign reply"}{c.resume_received_at ? ` · ${fmtTime(c.resume_received_at)}` : ""}</span>
          <a href={`/api/candidates/${c.id}/resume`} target="_blank" className="hover:text-ink">Open ↗</a>
        </div>
        <iframe key={c.resume_path} src={`/api/candidates/${c.id}/resume#view=FitH`} className="h-[580px] w-full rounded-lg border border-line" title="Resume" />
      </div>
    );
  if (c.resume_text) return <pre className="max-h-[580px] overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed">{c.resume_text}</pre>;
  return <ResumeWaiting s={s} />;
}

function ResumeWaiting({ s }: { s: ScreenState }) {
  return (
    <div className="rounded-lg border border-dashed border-amber-300 bg-amber-50 p-4 text-sm">
      <div className="font-medium text-amber-900">No resume yet</div>
      <p className="mt-1 text-amber-900/80">
        When {s.c.email ?? "the candidate"} replies with it, the resume agent attaches it here
        {s.c.status === "Resume follow up" ? " and moves the status on" : ""}.
      </p>
      {s.demoEmail && (
        <button onClick={s.simulateEmail} disabled={!!s.busy} className="btn-gold mt-3">
          {s.busy === "email" ? "Receiving…" : "Simulate the candidate's email"}
        </button>
      )}
    </div>
  );
}
