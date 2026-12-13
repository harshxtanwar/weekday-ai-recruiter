"use client";

import { AiCostTable } from "@/components/AiCost";
import { FitBadge, StatusChip } from "@/components/StatusChip";
import { IC_QUESTIONS, requiredKeys, shortLabel } from "@/domain/ic";
import type { ScreenState } from "../useScreen";
import { Panel, Thinking, fmtDur, fmtTime } from "./ui";

/** After the call: what's missing, the AI summary and the suggested status. */
export function WrapUp({ s }: { s: ScreenState }) {
  const sum = s.c.summary;
  const missing = requiredKeys(s.answers).filter((k) => !s.answers[k]?.value);
  const missingExtras = s.c.job.extra_questions.filter((q) => !s.answers.extra?.[q]?.value);
  const live = s.listening || s.demoRunning;
  return (
    <Panel title="Wrap-up" right={<button onClick={s.summarize} disabled={!!s.busy || live || !s.callStarted} className="btn-primary py-1.5">{s.busy === "summary" ? "Writing…" : sum ? "Regenerate" : "Wrap up the call"}</button>}>
      {s.callStarted && (missing.length > 0 || missingExtras.length > 0) && (
        <div className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          <div className="font-medium">Not covered yet</div>
          <ul className="mt-1 list-disc pl-5">
            {missing.map((k) => {
              const q = IC_QUESTIONS.find((x) => x.key === k)!;
              return <li key={k}>{q.recruiterOnly ? "Comms rating (your call)" : q.ask || q.label}</li>;
            })}
            {missingExtras.map((q) => <li key={q}>{q}</li>)}
          </ul>
        </div>
      )}
      {s.busy === "summary" && <Thinking text="Scoring fit against the JD…" />}
      {sum && s.busy !== "summary" && (
        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-3">
            <FitBadge score={sum.fitScore} />
            <p className="leading-relaxed">{sum.fitRationale}</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <List title="Green flags" items={sum.greenFlags} tone="text-emerald-700" />
            <List title="Red flags" items={sum.redFlags} tone="text-rose-700" />
          </div>
          <div className="rounded-lg bg-neutral-50 p-3"><span className="text-xs text-muted">Next step · </span>{sum.nextStep}</div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted">Status (SOP rule)</span>
            {sum.suggestedStatus ? (
              <>
                <StatusChip status={sum.suggestedStatus} />
                {sum.suggestedStatus !== s.c.status && <button onClick={() => s.setStatus(sum.suggestedStatus!)} className="btn-ghost py-1 text-xs">Apply</button>}
              </>
            ) : (
              <span className="text-xs text-amber-700">
                {s.c.status === "Completed all info" ? `Marked complete by the caller with ${missing.length + missingExtras.length} answer(s) missing` : "IC incomplete: call back for the missing answers (status: Call scheduled for later)"}
              </span>
            )}
          </div>
        </div>
      )}
      {!sum && s.busy !== "summary" && <p className="text-sm text-muted">{s.callStarted ? "Click “Wrap up the call” for the fit score, flags, next step and status." : "Available after the call."}</p>}
    </Panel>
  );
}

function List({ title, items, tone }: { title: string; items: string[]; tone: string }) {
  return (
    <div>
      <div className={`text-xs font-medium ${tone}`}>{title}</div>
      <ul className="mt-1 space-y-0.5">{items.length ? items.map((f, i) => <li key={i}>• {f}</li>) : <li className="text-muted">None</li>}</ul>
    </div>
  );
}

/** Recordings + activity: what an account manager or admin checks later. */
export function History({ s }: { s: ScreenState }) {
  return (
    <Panel title="Recordings & activity">
      {s.c.recordings.length === 0 ? (
        <p className="text-sm text-muted">{s.callStarted ? "No recording for this call (the transcript was added directly)." : "No recordings yet."}</p>
      ) : (
        <ul className="space-y-3">
          {s.c.recordings.map((r) => (
            <li key={r.id}>
              <div className="mb-1 flex justify-between text-xs text-muted">
                <span>{fmtTime(r.created_at)}{r.source === "demo" ? " · demo call" : ""}</span>
                <span>{fmtDur(r.duration_sec)}</span>
              </div>
              <audio controls preload="none" src={`/api/recordings/${r.id}`} className="h-9 w-full" />
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 rounded-lg bg-neutral-50 p-3">
        <AiCostTable rows={s.c.aiCost} title="AI cost for this candidate (measured)" />
      </div>
      <ol className="mt-5 space-y-2 border-l border-line pl-4 text-sm">
        {s.c.events.filter((e) => e.type !== "wrapup").map((e) => (
          <li key={e.id} className="relative">
            <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-gold" />
            <div>{e.detail}</div>
            <div className="text-xs text-muted">{fmtTime(e.created_at)}</div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

/** Admin only: check the caller's written answers against what was actually said. */
export function QaPanel({ s }: { s: ScreenState }) {
  const a = s.c.audit;
  const label = shortLabel;
  return (
    <Panel title="QA check (admin)" right={<button onClick={s.audit} disabled={!!s.busy || !s.c.transcript} className="btn-ghost py-1.5">{s.busy === "audit" ? "Checking…" : a ? "Re-check" : "Check answers vs call"}</button>}>
      {!s.c.transcript && <p className="text-sm text-muted">No call transcript yet.</p>}
      {a && (
        <ul className="divide-y divide-line text-sm">
          {a.items.map((i) => (
            <li key={i.field} className="flex gap-2 py-1.5">
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${i.verdict === "supported" ? "bg-emerald-500" : i.verdict === "contradicted" ? "bg-rose-500" : "bg-amber-400"}`} />
              <div>
                <span className="text-muted">{label(i.field)}: </span>
                <span className="font-medium">{i.written}</span>
                {i.verdict !== "supported" && <div className="text-xs text-rose-700">{i.note}</div>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
