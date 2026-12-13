"use client";

import { useState } from "react";
import { FitBadge, StatusChip } from "@/components/StatusChip";
import { IC_QUESTIONS, amSummary, hikePercent, renderWriteUp, requiredKeys, shortLabel, type Answer } from "@/domain/ic";
import type { ScreenState } from "../useScreen";
import { Panel, Tabs } from "./ui";

const SHORT: Partial<Record<string, string>> = {
  ctcFixed: "CTC fixed (LPA)",
  ctcVariable: "Variable / bonus (LPA)",
  ctcEsops: "ESOPs / RSUs (yearly)",
  locationNote: "Location / work-mode hesitation",
  jobSearchStatus: "Actively or passively looking",
};

/**
 * Right column. Two views of the SAME data:
 *  - Sheet: the 15 IC questions filling live, editable;
 *  - Paste: the same answers rendered in the team's exact dashboard template.
 */
export function IcSheet({ s, caller }: { s: ScreenState; caller: string }) {
  const [tab, setTab] = useState<"sheet" | "paste">("sheet");
  const [copied, setCopied] = useState(false);
  const a = s.answers;
  const required = new Set(requiredKeys(a));
  const rows = IC_QUESTIONS.filter((q) => required.has(q.key) || a[q.key]?.value);
  const filled = [...required].filter((k) => a[k]?.value).length;
  const hike = hikePercent(a);
  const hikeHigh = hike ? Math.max(...hike) > 30 : false;
  const text = renderWriteUp({ date: new Date(), recruiter: caller, company: s.c.job.company, answers: a, resumeShared: s.c.resume_shared, extraQuestions: s.extraQuestions });

  return (
    <Panel title="IC sheet" right={<Tabs value={tab} onChange={setTab} options={[["sheet", `Sheet · ${filled}/${required.size}`], ["paste", "Paste into dashboard"]]} />}>
      {tab === "sheet" ? (
        <>
          {s.transcript.trim() && !s.listening && !s.demoRunning && filled < required.size / 2 && (
            <div className="mb-3 flex items-center justify-between gap-3 rounded-lg bg-gold-soft p-3">
              <span className="text-sm text-indigo-900">There is a transcript, but the sheet is mostly empty.</span>
              <button onClick={() => s.extract(true)} disabled={!!s.busy} className="btn-gold shrink-0 py-1.5">
                {s.busy === "extract" ? "Reading the call…" : "Fill from the call"}
              </button>
            </div>
          )}
          <AmSummary s={s} />
          <div className="h-1 overflow-hidden rounded-full bg-neutral-100">
            <div className="h-full bg-gold transition-all" style={{ width: `${(filled / required.size) * 100}%` }} />
          </div>
          <ul className="mt-2 divide-y divide-line">
            {rows.map((q) => (
              <Row
                key={q.key}
                label={`${q.n === "-" ? "" : `${q.n.replace(/[abc]$/, "")}) `}${SHORT[q.key] ?? q.label.replace(/\s*-\s*$/, "")}`}
                answer={a[q.key]}
                missing={s.callStarted && required.has(q.key)}
                onEdit={(v) => s.editAnswer(q.key, v)}
                tag={q.key === "expectedCtc" && hike ? { text: `Hike ${hike[0] === hike[1] ? hike[0] : `${hike[0]}-${hike[1]}`}%`, bad: hikeHigh } : undefined}
              />
            ))}
          </ul>
          {s.extraQuestions.length > 0 && (
            <>
              <div className="mt-4 text-xs font-medium text-muted">Client & role questions</div>
              <ul className="divide-y divide-line">
                {s.extraQuestions.map((q) => <Row key={q} label={q} answer={a.extra?.[q]} missing={s.callStarted} onEdit={(v) => s.editExtra(q, v)} />)}
              </ul>
            </>
          )}
        </>
      ) : (
        <>
          <p className="text-xs text-muted">Same answers, in the exact template the team pastes into the Weekday candidate dashboard.</p>
          <pre className="mt-2 max-h-[600px] overflow-auto whitespace-pre-wrap rounded-lg bg-neutral-50 p-3 font-mono text-[11.5px] leading-relaxed">{text}</pre>
          <button
            onClick={() => {
              navigator.clipboard.writeText(text);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="btn-primary mt-2"
          >
            {copied ? "Copied ✓" : "Copy"}
          </button>
        </>
      )}
    </Panel>
  );
}

function Row({ label, answer, missing, onEdit, tag }: { label: string; answer?: Answer; missing: boolean; onEdit: (v: string) => void; tag?: { text: string; bad: boolean } }) {
  const [editing, setEditing] = useState(false);
  const filled = !!answer?.value;
  const dot = filled ? (answer?.unverified ? "bg-amber-500" : "bg-emerald-500") : missing ? "bg-rose-500" : "bg-neutral-200";
  return (
    <li className="flex gap-2.5 py-2 text-sm">
      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot}`} />
      <div className="min-w-0 flex-1">
        <div className="text-xs text-muted">{label}</div>
        {editing ? (
          <input
            autoFocus
            defaultValue={answer?.value ?? ""}
            className="input mt-1 py-1"
            onBlur={(e) => {
              setEditing(false);
              if (e.target.value !== (answer?.value ?? "")) onEdit(e.target.value);
            }}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          />
        ) : (
          <button onClick={() => setEditing(true)} className="block w-full text-left" title="Click to edit">
            {filled ? <span className="font-medium">{answer!.value}</span> : <span className="text-neutral-400">{missing ? "Not asked yet" : "—"}</span>}
            {tag && <span className={`chip ml-2 ${tag.bad ? "bg-rose-50 text-rose-700 ring-rose-200" : "bg-neutral-50 text-neutral-600 ring-line"}`}>{tag.text}</span>}
          </button>
        )}
        {filled && answer?.evidence && <div className="truncate text-[11px] text-muted" title={answer.evidence}>“{answer.evidence}”</div>}
        {answer?.unverified && <div className="text-[11px] text-amber-700">Quote not found in transcript. Check it.</div>}
        {answer?.source === "recruiter" && <div className="text-[11px] text-muted">Typed by caller</div>}
      </div>
    </li>
  );
}

/** What the account manager reads first. Built from the answers, so it updates with every edit. */
function AmSummary({ s }: { s: ScreenState }) {
  const pts = amSummary(s.answers, s.c.status);
  const sum = s.c.summary;
  const missing = [...requiredKeys(s.answers).filter((k) => !s.answers[k]?.value).map(shortLabel),
    ...s.c.job.extra_questions.filter((q) => !s.answers.extra?.[q]?.value)];
  const live = s.listening || s.demoRunning;
  if (!pts.length && !sum && s.busy !== "summary") return null;
  return (
    <div className="mb-3 rounded-lg border border-line bg-paper p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-medium uppercase tracking-wide text-muted">For the account manager</div>
        {s.callStarted && !live && (
          <button onClick={s.summarize} disabled={!!s.busy} className="text-xs text-gold hover:underline disabled:opacity-50">
            {s.busy === "summary" ? "Writing…" : sum ? "Update summary" : "Write summary"}
          </button>
        )}
      </div>

      {sum && s.busy !== "summary" && (
        <div className="mt-2 flex items-start gap-2.5 border-b border-line pb-2.5">
          <FitBadge score={sum.fitScore} />
          <p className="text-sm leading-snug">{sum.fitRationale}</p>
        </div>
      )}
      {s.busy === "summary" && <p className="mt-2 text-xs text-muted">Reading the call and scoring fit against the JD…</p>}

      <ul className="mt-2 space-y-1 text-sm">
        {pts.map((p) => (
          <li key={p.text} className="flex gap-2">
            <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${p.flag ? "bg-amber-500" : "bg-emerald-500"}`} />
            <span className={p.flag ? "font-medium text-amber-900" : ""}>{p.text}</span>
          </li>
        ))}
        {sum?.redFlags.slice(0, 3).map((f) => (
          <li key={f} className="flex gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
            <span className="text-rose-800">{f}</span>
          </li>
        ))}
      </ul>

      {sum && (
        <div className="mt-2.5 space-y-1.5 border-t border-line pt-2.5 text-sm">
          <div><span className="text-xs text-muted">Next step · </span>{sum.nextStep}</div>
          {s.callStarted && missing.length > 0 && <div className="text-xs text-amber-800">Not covered: {missing.join(", ")}</div>}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted">Status by SOP rule:</span>
            {sum.suggestedStatus ? (
              <>
                <StatusChip status={sum.suggestedStatus} />
                {sum.suggestedStatus !== s.c.status && <button onClick={() => s.setStatus(sum.suggestedStatus!)} className="btn-ghost py-0.5 text-xs">Apply</button>}
              </>
            ) : (
              <span className="text-amber-800">
                {s.c.status === "Completed all info" ? "marked complete by the caller with answers missing" : "IC incomplete: call back for the missing answers"}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
