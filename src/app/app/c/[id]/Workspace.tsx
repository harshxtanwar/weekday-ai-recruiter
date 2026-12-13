"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FitBadge, StatusChip } from "@/components/StatusChip";
import type { Candidate, Event as DbEvent, Job, Recording } from "@/lib/db";
import demo from "@/lib/demo-timeline.json";
import {
  IC_QUESTIONS,
  STATUSES,
  hikePercent,
  renderWriteUp,
  type Answer,
  type Answers,
  type IcKey,
  type Prep,
  type Status,
  type Summary,
} from "@/lib/ic";

type Full = Candidate & { job: Job; events: DbEvent[]; recordings: Recording[] };

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "content-type": "application/json", ...(init?.headers ?? {}) } });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data as T;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type SpeechRec = any;

const fmtTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const fmtDur = (s: number | null) => (s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "");

export default function Workspace({ initial }: { initial: Full }) {
  const params = useSearchParams();
  const [c, setC] = useState<Full>(initial);
  const [prep, setPrep] = useState<Prep | null>(initial.prep);
  const [answers, setAnswers] = useState<Answers>(initial.answers ?? {});
  const [summary, setSummary] = useState<Summary | null>(initial.summary);
  const [status, setStatus] = useState<Status>(initial.status);
  const [transcript, setTranscript] = useState(initial.transcript ?? "");
  const [interim, setInterim] = useState("");
  const [busy, setBusy] = useState<null | "prep" | "extract" | "summary" | "email">(null);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [demoRunning, setDemoRunning] = useState(false);
  const [speed, setSpeed] = useState(1.5);
  const [leftTab, setLeftTab] = useState<"brief" | "resume" | "jd">("brief");
  const [recruiter, setRecruiter] = useState("Harshwardhan");
  const [copied, setCopied] = useState(false);
  const recRef = useRef<SpeechRec>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const callStart = useRef<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastExtracted = useRef(initial.transcript ?? "");
  const inFlight = useRef(false);
  const transcriptRef = useRef(transcript);
  const answersRef = useRef(answers);
  useEffect(() => {
    transcriptRef.current = transcript;
    answersRef.current = answers;
  }, [transcript, answers]);

  const hasResume = !!(c.resume_path || c.resume_text);
  const isDemo = c.name.startsWith("Arjun");

  const refresh = useCallback(async () => {
    const fresh = await api<Full>(`/api/candidates/${c.id}`).catch(() => null);
    if (fresh) {
      setC(fresh);
      setStatus(fresh.status);
    }
    return fresh;
  }, [c.id]);

  const extraQuestions = useMemo(
    () => [...c.job.extra_questions, ...(prep?.gaps.slice(0, 1).map((g) => g.question) ?? []), ...(prep?.roleQuestions.map((r) => r.question) ?? [])],
    [c.job.extra_questions, prep],
  );

  /* ---------------- prep ---------------- */
  const runPrep = useCallback(async () => {
    setBusy("prep");
    setError(null);
    try {
      const { prep } = await api<{ prep: Prep }>(`/api/candidates/${c.id}/prep`, { method: "POST" });
      setPrep(prep);
      refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }, [c.id, refresh]);

  const autoPrepped = useRef(false);
  useEffect(() => {
    if (!autoPrepped.current && !prep && hasResume && (params.get("prep") === "1" || status === "To be called")) {
      autoPrepped.current = true;
      runPrep();
    }
  }, [prep, hasResume, params, status, runPrep]);

  /* ---------------- extraction ---------------- */
  const extract = useCallback(async () => {
    const t = transcriptRef.current;
    if (!t.trim() || inFlight.current || t === lastExtracted.current) return;
    inFlight.current = true;
    setBusy("extract");
    setError(null);
    try {
      const { answers } = await api<{ answers: Answers }>(`/api/candidates/${c.id}/extract`, {
        method: "POST",
        body: JSON.stringify({ transcript: t, answers: answersRef.current }),
      });
      lastExtracted.current = t;
      setAnswers(answers);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      inFlight.current = false;
      setBusy(null);
    }
  }, [c.id]);

  useEffect(() => {
    if (!listening && !demoRunning) return;
    const t = setInterval(extract, 20000);
    return () => clearInterval(t);
  }, [listening, demoRunning, extract]);

  async function uploadRecording(blob: Blob, durationSec: number, source: string) {
    const fd = new FormData();
    fd.set("audio", blob, source === "demo" ? "demo.m4a" : "call.webm");
    fd.set("durationSec", String(durationSec));
    fd.set("source", source);
    const res = await fetch(`/api/candidates/${c.id}/recordings`, { method: "POST", body: fd });
    if (!res.ok) setError((await res.json()).error ?? "Could not save the recording");
  }

  /* ---------------- live call: speech-to-text + recording ---------------- */
  async function startListening() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setError("Live transcription needs Chrome or Edge. You can paste a transcript instead.");
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError("Microphone permission was denied.");
      return;
    }
    const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "";
    const mr = new MediaRecorder(stream, { mimeType: mime || undefined, audioBitsPerSecond: 32000 });
    const chunks: Blob[] = [];
    mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    mr.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      const dur = Math.round((Date.now() - callStart.current) / 1000);
      await uploadRecording(new Blob(chunks, { type: mr.mimeType || "audio/webm" }), dur, "mic");
      await api(`/api/candidates/${c.id}/call`, { method: "POST", body: JSON.stringify({ type: "ended", durationSec: dur }) });
      refresh();
    };
    mr.start(1000);
    mediaRef.current = mr;

    const rec: SpeechRec = new SR();
    rec.lang = "en-IN";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (ev: any) => {
      let finalText = "";
      let interimText = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) finalText += r[0].transcript.trim() + "\n";
        else interimText += r[0].transcript;
      }
      if (finalText) setTranscript((t) => t + finalText);
      setInterim(interimText);
    };
    rec.onend = () => {
      if (recRef.current === rec) rec.start();
    };
    recRef.current = rec;
    rec.start();
    callStart.current = Date.now();
    setListening(true);
    api(`/api/candidates/${c.id}/call`, { method: "POST", body: JSON.stringify({ type: "started" }) });
  }
  function stopListening() {
    const rec = recRef.current;
    recRef.current = null;
    rec?.stop();
    mediaRef.current?.stop();
    mediaRef.current = null;
    setListening(false);
    setInterim("");
    setTimeout(extract, 300);
  }

  /* ---------------- demo call: real audio, transcript streams in sync ---------------- */
  async function playDemo() {
    setTranscript("");
    setAnswers({});
    lastExtracted.current = "";
    setDemoRunning(true);
    await api(`/api/candidates/${c.id}/call`, { method: "POST", body: JSON.stringify({ type: "started", demo: true }) });
    const audio = new Audio("/demo/demo-call.m4a");
    audio.playbackRate = speed;
    audioRef.current = audio;
    let shown = 0;
    audio.ontimeupdate = () => {
      while (shown < demo.timeline.length && demo.timeline[shown].t <= audio.currentTime) {
        const line = demo.timeline[shown].line;
        setTranscript((t) => t + line + "\n");
        shown++;
      }
    };
    audio.onended = async () => {
      setTranscript(demo.timeline.map((l) => l.line).join("\n") + "\n");
      setDemoRunning(false);
      audioRef.current = null;
      setTimeout(extract, 200);
      await api(`/api/candidates/${c.id}/call`, { method: "POST", body: JSON.stringify({ type: "ended", durationSec: demo.duration }) });
      const blob = await (await fetch("/demo/demo-call.m4a")).blob();
      await uploadRecording(new Blob([blob], { type: "audio/mp4" }), demo.duration, "demo");
      refresh();
    };
    await audio.play();
  }
  function stopDemo() {
    const a = audioRef.current;
    if (a) {
      a.currentTime = a.duration;
      a.dispatchEvent(new Event("timeupdate"));
      a.pause();
      a.onended?.(new Event("ended"));
    }
  }
  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = speed;
  }, [speed]);

  /* ---------------- resume by email (demo) ---------------- */
  async function simulateEmail() {
    setBusy("email");
    setError(null);
    try {
      await api(`/api/candidates/${c.id}/simulate-email`, { method: "POST" });
      const fresh = await refresh();
      if (fresh) setPrep(fresh.prep);
      setLeftTab("resume");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  /* ---------------- answers editing ---------------- */
  async function saveAnswers(next: Answers) {
    setAnswers(next);
    await api(`/api/candidates/${c.id}`, { method: "PATCH", body: JSON.stringify({ answers: next }) }).catch((e) => setError(e.message));
  }
  function editAnswer(key: IcKey, value: string) {
    saveAnswers({ ...answersRef.current, [key]: { value: value || null, evidence: null, source: "recruiter" } as Answer });
  }
  function editExtra(q: string, value: string) {
    saveAnswers({ ...answersRef.current, extra: { ...(answersRef.current.extra ?? {}), [q]: { value: value || null, evidence: null, source: "recruiter" } as Answer } });
  }

  /* ---------------- summary & status ---------------- */
  async function runSummary() {
    await extract();
    setBusy("summary");
    setError(null);
    try {
      const { summary } = await api<{ summary: Summary }>(`/api/candidates/${c.id}/summary`, { method: "POST" });
      setSummary(summary);
      refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }
  async function changeStatus(s: Status) {
    setStatus(s);
    await api(`/api/candidates/${c.id}`, { method: "PATCH", body: JSON.stringify({ status: s }) }).catch((e) => setError(e.message));
    refresh();
  }

  /* ---------------- derived ---------------- */
  const hike = hikePercent(answers);
  const hikeHigh = hike ? Math.max(...hike) > 30 : false;
  const negotiableYes = /^y/i.test(answers.npNegotiable?.value ?? "");
  const required = (k: IcKey) => {
    const q = IC_QUESTIONS.find((x) => x.key === k)!;
    if (k === "hikeReason") return hikeHigh;
    if (k === "npNegotiableTo") return negotiableYes;
    if (q.recruiterOnly) return true;
    return !q.optional;
  };
  const missing = IC_QUESTIONS.filter((q) => required(q.key) && !answers[q.key]?.value);
  const missingExtras = extraQuestions.filter((q) => !answers.extra?.[q]?.value);
  const nextToAsk = missing.find((q) => !q.recruiterOnly && q.ask) ?? null;
  const requiredCount = IC_QUESTIONS.filter((q) => required(q.key)).length;
  const filledCount = requiredCount - missing.length;
  const callStarted = transcript.trim().length > 0;
  const live = listening || demoRunning;

  const writeUp = renderWriteUp({
    date: new Date(),
    recruiter,
    company: c.job.company,
    answers,
    resumeShared: c.resume_shared,
    extraQuestions: c.job.extra_questions,
  });

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6">
      {/* header */}
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/app" className="text-sm text-muted hover:text-ink">← Queue</Link>
        <h1 className="font-semibold tracking-[-0.03em] text-3xl">{c.name}</h1>
        <span className="text-sm text-muted">{c.job.company} · {c.job.role}</span>
        <StatusChip status={status} />
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {c.phone && <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="btn-ghost py-1.5">📞 {c.phone}</a>}
          <select className="input w-auto py-1.5" value={status} onChange={(e) => changeStatus(e.target.value as Status)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      {error && <p className="mt-3 rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</p>}

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* ---------------- column 1: brief / resume / JD ---------------- */}
        <section className="card flex flex-col p-4">
          <div className="flex gap-1 rounded-full bg-paper p-1 text-sm">
            {(["brief", "resume", "jd"] as const).map((t) => (
              <button key={t} onClick={() => setLeftTab(t)} className={`flex-1 rounded-full px-3 py-1.5 ${leftTab === t ? "bg-white font-medium shadow-sm" : "text-muted"}`}>
                {t === "brief" ? "Call brief" : t === "resume" ? `Resume${hasResume ? "" : " ·  missing"}` : "JD"}
              </button>
            ))}
          </div>

          {leftTab === "brief" && (
            <div className="mt-4 space-y-4 text-sm">
              {!prep && busy === "prep" && <Thinking text="Reading the resume against the JD…" />}
              {!prep && busy !== "prep" && hasResume && <button onClick={runPrep} className="btn-gold w-full">Prep this call</button>}
              {!hasResume && <ResumeWaiting c={c} busy={busy === "email"} onSimulate={simulateEmail} />}
              {prep && (
                <>
                  <div className="rounded-xl bg-paper p-3">
                    <div className="label mb-1">Opener</div>
                    <p className="leading-relaxed">{prep.opener.replace(/<[^>]*name[^>]*>/gi, recruiter)}</p>
                  </div>
                  <p className="leading-relaxed">{prep.snapshot.oneLiner}</p>
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    {prep.snapshot.currentCompany && <Pill>{prep.snapshot.currentCompany}</Pill>}
                    {prep.snapshot.totalExperienceYears != null && <Pill>{prep.snapshot.totalExperienceYears} yrs</Pill>}
                    {prep.snapshot.location && <Pill>{prep.snapshot.location}</Pill>}
                  </div>
                  <div>
                    <div className="label mb-1.5">Worth probing</div>
                    <ul className="space-y-2">
                      {prep.gaps.map((g, i) => (
                        <li key={i} className="rounded-xl border border-line p-3">
                          <div className="font-medium">{g.issue}</div>
                          <div className="mt-0.5 text-xs text-muted">{g.whyItMatters}</div>
                          <div className="mt-1.5 text-[13px]">Ask: “{g.question}”</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button onClick={runPrep} disabled={!!busy} className="text-xs text-muted hover:text-ink">↻ Re-run prep</button>
                </>
              )}
            </div>
          )}

          {leftTab === "resume" && (
            <div className="mt-4 flex-1">
              {c.resume_path ? (
                <>
                  <div className="mb-2 flex items-center justify-between text-xs text-muted">
                    <span>
                      {c.resume_source === "email" ? "📧 Received by email" : c.resume_source === "uploaded" ? "Uploaded" : "From campaign reply"}
                      {c.resume_received_at ? ` · ${fmtTime(c.resume_received_at)}` : ""}
                    </span>
                    <a href={`/api/candidates/${c.id}/resume`} target="_blank" className="hover:text-ink">Open ↗</a>
                  </div>
                  <iframe key={c.resume_path} src={`/api/candidates/${c.id}/resume#view=FitH`} className="h-[560px] w-full rounded-xl border border-line" title="Resume" />
                </>
              ) : c.resume_text ? (
                <pre className="max-h-[560px] overflow-auto whitespace-pre-wrap rounded-xl bg-paper p-3 font-sans text-xs leading-relaxed">{c.resume_text}</pre>
              ) : (
                <ResumeWaiting c={c} busy={busy === "email"} onSimulate={simulateEmail} />
              )}
            </div>
          )}

          {leftTab === "jd" && (
            <div className="mt-4 text-sm">
              <p className="font-medium">{c.job.role} · {c.job.company}</p>
              <p className="text-xs text-muted">{c.job.location}</p>
              <pre className="mt-3 max-h-[520px] overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed">{c.job.jd}</pre>
              {c.prior_ic && (
                <div className="mt-3">
                  <div className="label">Previous IC (another recruiter)</div>
                  <pre className="mt-1 whitespace-pre-wrap font-sans text-xs">{c.prior_ic}</pre>
                </div>
              )}
            </div>
          )}
        </section>

        {/* ---------------- column 2: live call ---------------- */}
        <section className="card p-4">
          <div className="flex items-center justify-between">
            <p className="label">Live call</p>
            {busy === "extract" && <span className="text-xs text-gold">updating IC sheet…</span>}
          </div>
          {nextToAsk && callStarted && (
            <div className="mt-3 rounded-xl bg-ink px-3 py-2.5 text-sm text-white">
              <span className="text-xs uppercase tracking-wider text-white/60">Ask next · Q{nextToAsk.n.replace(/[abc]$/, "")}</span>
              <div>“{nextToAsk.ask}”</div>
            </div>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {!listening ? (
              <button onClick={startListening} disabled={demoRunning} className="btn-primary">● Start call</button>
            ) : (
              <button onClick={stopListening} className="btn btn-primary bg-red-600 hover:bg-red-700">
                <span className="rec-dot h-2 w-2 rounded-full bg-white" /> End call
              </button>
            )}
            {isDemo && !demoRunning && (
              <button onClick={playDemo} disabled={listening} className="btn-gold">▶ Play demo call</button>
            )}
            {demoRunning && (
              <>
                <button onClick={stopDemo} className="btn btn-primary bg-red-600 hover:bg-red-700">
                  <span className="rec-dot h-2 w-2 rounded-full bg-white" /> Skip to end
                </button>
                <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="input w-auto py-1.5 text-xs">
                  {[1, 1.5, 2].map((s) => <option key={s} value={s}>{s}×</option>)}
                </select>
              </>
            )}
          </div>
          <p className="mt-2 text-xs text-muted">
            {live ? "Recording and transcribing. The IC sheet refreshes every 20s." : "Phone on speaker. Calls are recorded and transcribed in the browser (Chrome/Edge)."}
          </p>
          <textarea
            value={transcript + (interim ? interim : "")}
            onChange={(e) => setTranscript(e.target.value)}
            onBlur={() => api(`/api/candidates/${c.id}`, { method: "PATCH", body: JSON.stringify({ transcript }) }).catch(() => {})}
            placeholder="Transcript appears here live. You can also paste one from Exotel or any notetaker."
            className="input mt-3 h-[470px] resize-none font-mono text-[12.5px] leading-relaxed"
          />
          <button onClick={extract} disabled={!transcript.trim() || !!busy} className="btn-ghost mt-2 w-full py-1.5">Update IC sheet now</button>
        </section>

        {/* ---------------- column 3: IC sheet ---------------- */}
        <section className="card p-4">
          <div className="flex items-center justify-between">
            <p className="label">IC sheet</p>
            <span className="text-xs text-muted">{filledCount}/{requiredCount} required</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
            <div className="h-full bg-gold transition-all" style={{ width: `${(filledCount / requiredCount) * 100}%` }} />
          </div>
          <ul className="mt-3 divide-y divide-line">
            {IC_QUESTIONS.filter((q) => required(q.key) || answers[q.key]?.value).map((q) => (
              <IcRow
                key={q.key}
                n={q.n}
                label={q.key === "jobSearchStatus" ? "Actively / passively looking?" : q.label.split(" - ")[0].split("(")[0].replace(/^Internal note.*/, "Location hesitation note")}
                answer={answers[q.key]}
                required={required(q.key)}
                callStarted={callStarted}
                onEdit={(v) => editAnswer(q.key, v)}
                hint={q.key === "expectedCtc" && hike ? `Hike ${hike[0] === hike[1] ? hike[0] : `${hike[0]}-${hike[1]}`}%` : undefined}
                hintBad={q.key === "expectedCtc" && hikeHigh}
              />
            ))}
          </ul>
          {extraQuestions.length > 0 && (
            <>
              <p className="label mt-4">Client & role questions</p>
              <ul className="mt-1 divide-y divide-line">
                {extraQuestions.map((q) => (
                  <IcRow key={q} label={q} answer={answers.extra?.[q]} required callStarted={callStarted} onEdit={(v) => editExtra(q, v)} />
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      {/* ---------------- wrap-up ---------------- */}
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.1fr)]">
        <section className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="label">Screening summary</p>
            <button onClick={runSummary} disabled={!!busy || live} className="btn-primary py-1.5">
              {busy === "summary" ? "Writing…" : summary ? "Regenerate" : "Wrap up the call"}
            </button>
          </div>
          {(missing.length > 0 || missingExtras.length > 0) && callStarted && (
            <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
              <div className="font-medium text-amber-900">Not covered yet</div>
              <ul className="mt-1 list-disc pl-5 text-amber-900/90">
                {missing.map((q) => <li key={q.key}>{q.recruiterOnly ? "Comms rating (your call)" : q.ask || q.label}</li>)}
                {missingExtras.map((q) => <li key={q}>{q}</li>)}
              </ul>
            </div>
          )}
          {busy === "summary" && <Thinking text="Scoring fit against the JD and checking the SOP rules…" />}
          {summary && busy !== "summary" && (
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <FitBadge score={summary.fitScore} />
                <p className="leading-relaxed">{summary.fitRationale}</p>
              </div>
              <Flags title="Green flags" items={summary.greenFlags} tone="green" />
              <Flags title="Red flags" items={summary.redFlags} tone="red" />
              <div className="rounded-xl bg-paper p-3">
                <div className="label">Next step</div>
                <p className="mt-1">{summary.nextStep}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-muted">Suggested:</span>
                <StatusChip status={summary.suggestedStatus} />
                {summary.suggestedStatus !== status && (
                  <button onClick={() => changeStatus(summary.suggestedStatus)} className="btn-ghost py-1">Apply</button>
                )}
              </div>
            </div>
          )}
        </section>

        <section className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="label">Dashboard write-up</p>
            <div className="flex items-center gap-2">
              <input value={recruiter} onChange={(e) => setRecruiter(e.target.value)} className="input w-32 py-1.5" aria-label="Recruiter name" />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(writeUp);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="btn-primary py-1.5"
              >
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>
          </div>
          <pre className="mt-3 max-h-[440px] overflow-auto whitespace-pre-wrap rounded-xl bg-paper p-3 font-mono text-[11.5px] leading-relaxed">{writeUp}</pre>
        </section>

        <section className="card space-y-5 p-5">
          <div>
            <p className="label">Call recordings</p>
            {c.recordings.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No recordings yet.</p>
            ) : (
              <ul className="mt-2 space-y-3">
                {c.recordings.map((r) => (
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
          </div>
          <div>
            <p className="label">Activity</p>
            <ol className="mt-2 space-y-2 border-l border-line pl-4 text-sm">
              {c.events.filter((e) => e.type !== "wrapup").map((e) => (
                <li key={e.id} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-gold" />
                  <div>{e.detail}</div>
                  <div className="text-xs text-muted">{fmtTime(e.created_at)}</div>
                </li>
              ))}
              {c.events.length === 0 && <li className="text-muted">Nothing yet.</li>}
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
}

function ResumeWaiting({ c, busy, onSimulate }: { c: Full; busy: boolean; onSimulate: () => void }) {
  return (
    <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/60 p-4 text-sm">
      <div className="font-medium text-amber-900">Waiting for the resume</div>
      <p className="mt-1 text-amber-900/80">
        Candidate was asked to email it. When a mail from <b>{c.email ?? "their address"}</b> lands in the resumes inbox, the resume agent
        attaches the newest PDF here and moves the status on its own.
      </p>
      <button onClick={onSimulate} disabled={busy} className="btn-gold mt-3">
        {busy ? "Receiving…" : "📧 Simulate candidate's email"}
      </button>
    </div>
  );
}

function IcRow(props: {
  n?: string;
  label: string;
  answer?: Answer;
  required: boolean;
  callStarted: boolean;
  onEdit: (v: string) => void;
  hint?: string;
  hintBad?: boolean;
}) {
  const { answer } = props;
  const [editing, setEditing] = useState(false);
  const filled = !!answer?.value;
  const state = filled ? (answer?.unverified ? "warn" : "ok") : props.callStarted && props.required ? "missing" : "idle";
  const dot = { ok: "bg-emerald-500", warn: "bg-amber-500", missing: "bg-rose-500", idle: "bg-line" }[state];
  return (
    <li className="flex gap-2.5 py-2 text-sm">
      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot}`} />
      <div className="min-w-0 flex-1">
        <div className="text-xs text-muted">{props.n && props.n !== "-" ? `${props.n.replace(/[abc]$/, "")}) ` : ""}{props.label}</div>
        {editing ? (
          <input
            autoFocus
            defaultValue={answer?.value ?? ""}
            className="input mt-1 py-1"
            onBlur={(e) => {
              setEditing(false);
              if (e.target.value !== (answer?.value ?? "")) props.onEdit(e.target.value);
            }}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          />
        ) : (
          <button onClick={() => setEditing(true)} className="mt-0.5 block w-full text-left">
            {filled ? <span className="font-medium">{answer!.value}</span> : <span className="text-muted/70">{state === "missing" ? "Not asked yet" : "-"}</span>}
            {props.hint && <span className={`ml-2 chip ${props.hintBad ? "bg-rose-50 text-rose-700 ring-rose-200" : "bg-slate-50 text-slate-600 ring-slate-200"}`}>{props.hint}</span>}
          </button>
        )}
        {filled && answer?.evidence && <div className="mt-0.5 truncate text-[11px] text-muted" title={answer.evidence}>“{answer.evidence}”</div>}
        {answer?.unverified && <div className="text-[11px] text-amber-700">Quote not found in transcript. Double-check.</div>}
        {answer?.source === "recruiter" && <div className="text-[11px] text-muted">edited by you</div>}
      </div>
    </li>
  );
}

function Flags({ title, items, tone }: { title: string; items: string[]; tone: "green" | "red" }) {
  return (
    <div className={`rounded-xl p-3 ${tone === "green" ? "bg-emerald-50" : "bg-rose-50"}`}>
      <div className={`text-xs font-semibold ${tone === "green" ? "text-emerald-800" : "text-rose-800"}`}>{title}</div>
      <ul className="mt-1 space-y-0.5">{items.length ? items.map((f, i) => <li key={i}>• {f}</li>) : <li className="text-muted">None</li>}</ul>
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-paper px-2 py-0.5 ring-1 ring-line">{children}</span>;
}

function Thinking({ text }: { text: string }) {
  return (
    <div className="mt-3 flex items-center gap-2 text-sm text-muted">
      <span className="h-3 w-3 animate-spin rounded-full border-2 border-gold border-t-transparent" />
      {text}
    </div>
  );
}
