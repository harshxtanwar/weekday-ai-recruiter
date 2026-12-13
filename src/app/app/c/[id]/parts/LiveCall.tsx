"use client";

import { currentStep, trackProgress } from "@/domain/talk-track";
import type { ScreenState } from "../useScreen";
import { Panel } from "./ui";

/** Middle column: call controls, the next line to say, and the live transcript. */
export function LiveCall({ s }: { s: ScreenState }) {
  const live = s.listening || s.demoRunning;
  const p = s.c.prep;
  const steps = p?.talkTrack ?? [];
  const states = p ? trackProgress(p, s.answers, s.c.job.extra_questions).map((st, i) => (s.ticked.includes(i) ? "done" : st)) : [];
  const idx = p && live ? currentStep(states) : -1;
  const next = idx >= 0 && states[idx] !== "done" ? steps[idx] : null;

  return (
    <Panel
      title="Live call"
      right={live ? <span className="inline-flex items-center gap-1.5 text-xs text-red-600"><span className="rec-dot h-1.5 w-1.5 rounded-full bg-red-600" /> Recording</span> : s.busy === "extract" ? <span className="text-xs text-gold">Reading the call…</span> : null}
    >
      <div className="flex flex-wrap items-center gap-2">
        {!s.listening ? (
          <button onClick={s.startCall} disabled={s.demoRunning || s.micWaiting} className="btn-primary">{s.micWaiting ? "Allow the microphone…" : s.callStarted ? "Call again" : "Start call"}</button>
        ) : (
          <button onClick={s.endCall} className="btn bg-red-600 text-white hover:bg-red-700">End call</button>
        )}
        {s.c.name.startsWith("Arjun") && !s.demoRunning && (
          <button onClick={s.playDemo} disabled={s.listening} className="btn-gold">▶ Play demo call</button>
        )}
        {s.demoRunning && (
          <>
            <button onClick={s.skipDemo} className="btn-ghost">Skip to end</button>
            <select value={s.speed} onChange={(e) => s.setSpeed(Number(e.target.value))} className="input w-auto py-1.5 text-xs">
              {[1, 1.5, 2].map((x) => <option key={x} value={x}>{x}×</option>)}
            </select>
          </>
        )}
      </div>

      {next && (
        <div className="mt-3 flex items-start gap-3 rounded-lg bg-ink px-3 py-2.5 text-sm text-white">
          <div className="flex-1">
            <div className="text-[11px] font-medium uppercase tracking-wide text-white/50">Say next</div>
            {next.say}
          </div>
          <button onClick={() => s.tick(idx)} className="shrink-0 rounded-md bg-white/10 px-2.5 py-1 text-xs hover:bg-white/20">Done ✓</button>
        </div>
      )}

      <textarea
        value={s.transcript + s.interim}
        onChange={(e) => s.setTranscript(e.target.value)}
        onBlur={s.saveTranscript}
        placeholder="Start the call with the phone on speaker. The transcript appears here. When the call ends, the IC sheet is filled from the whole call for you to check. You can also paste a transcript."
        className="input mt-3 min-h-[420px] flex-1 resize-none font-mono text-[12px] leading-relaxed"
      />
      <button onClick={() => s.extract(true)} disabled={!s.transcript.trim() || !!s.busy || live} className="btn-ghost mt-2">{s.busy === "extract" ? "Reading the call…" : "Fill IC sheet from transcript"}</button>
    </Panel>
  );
}
