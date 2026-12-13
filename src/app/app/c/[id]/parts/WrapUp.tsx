"use client";

import { useState } from "react";

import { AiCostTable } from "@/components/AiCost";
import { shortLabel } from "@/domain/ic";
import type { ScreenState } from "../useScreen";
import { Panel, fmtDur, fmtTime } from "./ui";

/** Recordings and activity, as one compact strip above the call screen. */
export function CallStrip({ s }: { s: ScreenState }) {
  const [open, setOpen] = useState(false);
  const recs = s.c.recordings;
  const events = s.c.events.filter((e) => e.type !== "wrapup");
  const aiRupees = Math.round(s.c.aiCost.reduce((t, r) => t + r.cost_usd, 0) * 85 * 10) / 10;
  return (
    <section className="card mt-4 p-3">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="shrink-0 text-xs font-medium text-muted">Recording</span>
          {recs[0] ? (
            <>
              <audio controls preload="none" src={`/api/recordings/${recs[0].id}`} className="h-8 w-full max-w-sm" />
              <span className="shrink-0 text-xs text-muted">{fmtDur(recs[0].duration_sec)}{recs[0].source === "voiced" ? " · re-voiced from transcript" : ""}{recs.length > 1 ? ` · ${recs.length} calls` : ""}</span>
            </>
          ) : (
            <span className="text-xs text-muted">{s.callStarted ? "None for this call (transcript added directly)" : "Saved here when the call ends"}</span>
          )}
        </div>
        <div className="flex min-w-0 items-center gap-2 text-xs">
          <span className="font-medium text-muted">Last activity</span>
          <span className="truncate">{events[0] ? `${events[0].detail} · ${fmtTime(events[0].created_at)}` : "None yet"}</span>
        </div>
        <div className="text-xs"><span className="font-medium text-muted">AI cost</span> {s.c.aiCost.length ? `₹${aiRupees}` : "—"}</div>
        <button onClick={() => setOpen((o) => !o)} className="text-xs text-gold hover:underline">{open ? "Hide" : "All activity"}</button>
      </div>
      {open && (
        <div className="mt-3 grid gap-4 border-t border-line pt-3 md:grid-cols-3">
          <div className="space-y-2">
            {recs.map((r) => (
              <div key={r.id}>
                <div className="mb-1 flex justify-between text-xs text-muted"><span>{fmtTime(r.created_at)}{r.source === "demo" ? " · demo call" : r.source === "voiced" ? " · re-voiced from transcript" : ""}</span><span>{fmtDur(r.duration_sec)}</span></div>
                <audio controls preload="none" src={`/api/recordings/${r.id}`} className="h-8 w-full" />
              </div>
            ))}
            {!recs.length && <p className="text-xs text-muted">No recordings.</p>}
          </div>
          <ol className="space-y-1.5 border-l border-line pl-4 text-xs">
            {events.map((e) => (
              <li key={e.id} className="relative">
                <span className="absolute -left-[21px] top-1 h-2 w-2 rounded-full bg-gold" />
                {e.detail} <span className="text-muted">· {fmtTime(e.created_at)}</span>
              </li>
            ))}
          </ol>
          <AiCostTable rows={s.c.aiCost} title="AI cost for this candidate (measured)" />
        </div>
      )}
    </section>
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
