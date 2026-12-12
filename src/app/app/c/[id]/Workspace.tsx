"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FitBadge, StatusChip } from "@/components/StatusChip";
import type { Candidate, Job } from "@/lib/db";
import { DEMO_TRANSCRIPT_LINES } from "@/lib/demo";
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

type Initial = Omit<Candidate, "resume_pdf_b64"> & { job: Job; has_pdf: boolean };

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "content-type": "application/json", ...(init?.headers ?? {}) } });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data as T;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type SpeechRec = any;

export default function Workspace({ initial }: { initial: Initial }) {
  const c = initial;
  const params = useSearchParams();
  const [prep, setPrep] = useState<Prep | null>(c.prep);
  const [answers, setAnswers] = useState<Answers>(c.answers ?? {});
  const [summary, setSummary] = useState<Summary | null>(c.summary);
  const [status, setStatus] = useState<Status>(c.status);
  const [transcript, setTranscript] = useState(c.transcript ?? "");
  const [interim, setInterim] = useState("");
  const [busy, setBusy] = useState<null | "prep" | "extract" | "summary">(null);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [demoRunning, setDemoRunning] = useState(false);
  const [recruiter, setRecruiter] = useState("Harshwardhan");
  const [copied, setCopied] = useState(false);
  const recRef = useRef<SpeechRec>(null);
  const lastExtracted = useRef(c.transcript ?? "");
  const inFlight = useRef(false);
  const transcriptRef = useRef(transcript);
  const answersRef = useRef(answers);
  transcriptRef.current = transcript;
  answersRef.current = answers;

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
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }, [c.id]);

  const autoPrepped = useRef(false);
  useEffect(() => {
    if (!autoPrepped.current && !c.prep && (params.get("prep") === "1" || c.status === "To be called") && (c.resume_text || c.has_pdf)) {
      autoPrepped.current = true;
      runPrep();
    }
  }, [c.prep, c.status, c.resume_text, c.has_pdf, params, runPrep]);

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

  // While a call is live, refresh the IC sheet every 20 seconds if new speech arrived.
  useEffect(() => {
    if (!listening && !demoRunning) return;
    const t = setInterval(extract, 20000);
    return () => clearInterval(t);
  }, [listening, demoRunning, extract]);

  /* ---------------- live speech ---------------- */
  function startListening() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setError("Live transcription needs Chrome or Edge. You can paste a transcript or run the demo call instead.");
      return;
    }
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
      if (recRef.current === rec) rec.start(); // Chrome stops after silence; keep going until the recruiter ends the call
    };
    rec.onerror = (ev: any) => {
      if (ev.error === "not-allowed") {
        setError("Microphone permission was denied.");
        stopListening();
      }
    };
    recRef.current = rec;
    rec.start();
    setListening(true);
  }
  function stopListening() {
    const rec = recRef.current;
    recRef.current = null;
    rec?.stop();
    setListening(false);
    setInterim("");
    setTimeout(extract, 300);
  }

  async function playDemo() {
    setTranscript("");
    lastExtracted.current = "";
    setDemoRunning(true);
    for (const line of DEMO_TRANSCRIPT_LINES) {
      await new Promise((r) => setTimeout(r, 1100));
      setTranscript((t) => t + line + "\n");
    }
    setDemoRunning(false);
    setTimeout(extract, 300);
  }

  /* ---------------- answers editing ---------------- */
  async function saveAnswers(next: Answers) {
    setAnswers(next);
    await api(`/api/candidates/${c.id}`, { method: "PATCH", body: JSON.stringify({ answers: next }) }).catch((e) => setError(e.message));
  }
  function editAnswer(key: IcKey, value: string) {
    const next = { ...answersRef.current, [key]: { value: value || null, evidence: null, source: "recruiter" } as Answer };
    saveAnswers(next);
  }
  function editExtra(q: string, value: string) {
    const next = { ...answersRef.current, extra: { ...(answersRef.current.extra ?? {}), [q]: { value: value || null, evidence: null, source: "recruiter" } as Answer } };
    saveAnswers(next);
  }

  /* ---------------- summary & status ---------------- */
  async function runSummary() {
    await extract();
    setBusy("summary");
    setError(null);
    try {
      const { summary } = await api<{ summary: Summary }>(`/api/candidates/${c.id}/summary`, { method: "POST" });
      setSummary(summary);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }
  async function changeStatus(s: Status) {
    setStatus(s);
    await api(`/api/candidates/${c.id}`, { method: "PATCH", body: JSON.stringify({ status: s }) }).catch((e) => setError(e.message));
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
  const filledCount = IC_QUESTIONS.filter((q) => required(q.key) && answers[q.key]?.value).length;
  const requiredCount = IC_QUESTIONS.filter((q) => required(q.key)).length;
  const callStarted = transcript.trim().length > 0;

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
        <h1 className="font-serif text-3xl">{c.name}</h1>
        <span className="text-sm text-muted">{c.job.company} · {c.job.role}</span>
        <StatusChip status={status} />
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {c.phone && <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="btn-ghost py-1.5">📞 {c.phone}</a>}
          <span className={`chip ${c.resume_shared ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-amber-50 text-amber-800 ring-amber-200"}`}>
            Resume {c.resume_shared ? "on file" : "missing"}
          </span>
          <select className="input w-auto py-1.5" value={status} onChange={(e) => changeStatus(e.target.value as Status)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      {error && <p className="mt-3 rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</p>}

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1.2fr)]">
        {/* ---------------- column 1: prep ---------------- */}
        <section className="space-y-4">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <p className="label">Before you dial</p>
              {prep && <button onClick={runPrep} disabled={!!busy} className="text-xs text-muted hover:text-ink">Re-run</button>}
            </div>
            {!prep && (
              <div className="mt-3">
                {busy === "prep" ? (
                  <Thinking text="Reading the resume against the JD…" />
                ) : c.resume_text || c.has_pdf ? (
                  <button onClick={runPrep} className="btn-gold w-full">Prep this call</button>
                ) : (
                  <p className="text-sm text-muted">No resume yet. Collect the IC on the call and mark Resume follow up.</p>
                )}
              </div>
            )}
            {prep && (
              <div className="mt-2 space-y-4 text-sm">
                <p className="leading-relaxed">{prep.snapshot.oneLiner}</p>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {prep.snapshot.currentCompany && <Pill>{prep.snapshot.currentTitle ? `${prep.snapshot.currentTitle} @ ` : ""}{prep.snapshot.currentCompany}</Pill>}
                  {prep.snapshot.totalExperienceYears != null && <Pill>{prep.snapshot.totalExperienceYears} yrs exp</Pill>}
                  {prep.snapshot.location && <Pill>{prep.snapshot.location}</Pill>}
                </div>
                {prep.gaps.map((g, i) => (
                  <div key={i} className="rounded-xl border border-rose-200 bg-rose-50/60 p-3">
                    <div className="text-xs font-semibold text-rose-700">Gap / oddity</div>
                    <div className="mt-0.5 font-medium">{g.issue}</div>
                    <div className="mt-1 text-xs text-muted">{g.whyItMatters}</div>
                    <div className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[13px]">“{g.question}”</div>
                  </div>
                ))}
                <div>
                  <div className="label mb-1.5">Opener</div>
                  <p className="rounded-xl bg-paper p-3 text-[13px] leading-relaxed">{prep.opener}</p>
                </div>
              </div>
            )}
          </div>
          <div className="card p-4 text-sm">
            <p className="label">The role</p>
            <p className="mt-1 font-medium">{c.job.role} · {c.job.company}</p>
            <p className="text-xs text-muted">{c.job.location}</p>
            <details className="mt-2">
              <summary className="cursor-pointer text-xs text-muted">Full JD</summary>
              <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed">{c.job.jd}</pre>
            </details>
            {c.prior_ic && (
              <details className="mt-2" open>
                <summary className="cursor-pointer text-xs text-muted">Previous IC (another recruiter)</summary>
                <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed">{c.prior_ic}</pre>
              </details>
            )}
          </div>
        </section>

        {/* ---------------- column 2: live call ---------------- */}
        <section className="space-y-4">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <p className="label">Live call</p>
              {busy === "extract" && <span className="text-xs text-gold">updating IC sheet…</span>}
            </div>
            {nextToAsk && callStarted && (
              <div className="mt-3 rounded-xl bg-ink px-3 py-2.5 text-sm text-white">
                <span className="text-xs uppercase tracking-wider text-white/60">Ask next · Q{nextToAsk.n}</span>
                <div>“{nextToAsk.ask}”</div>
              </div>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {!listening ? (
                <button onClick={startListening} disabled={demoRunning} className="btn-primary">● Start listening</button>
              ) : (
                <button onClick={stopListening} className="btn btn-primary bg-red-600 hover:bg-red-700">
                  <span className="rec-dot h-2 w-2 rounded-full bg-white" /> End call
                </button>
              )}
              {c.name.startsWith("Arjun") && (
                <button onClick={playDemo} disabled={listening || demoRunning} className="btn-gold">
                  {demoRunning ? "Demo call playing…" : "▶ Play demo call"}
                </button>
              )}
              <button onClick={extract} disabled={!transcript.trim() || !!busy} className="btn-ghost">Update answers</button>
            </div>
            <p className="mt-2 text-xs text-muted">
              Put the phone on speaker. Speech is transcribed in the browser (Chrome/Edge); the IC sheet refreshes every 20s.
            </p>
            <textarea
              value={transcript + (interim ? interim : "")}
              onChange={(e) => setTranscript(e.target.value)}
              onBlur={() => api(`/api/candidates/${c.id}`, { method: "PATCH", body: JSON.stringify({ transcript }) }).catch(() => {})}
              placeholder="Transcript appears here live. You can also paste a transcript from Exotel, Wispr Flow or any notetaker."
              className="input mt-3 h-[460px] resize-none font-mono text-[12.5px] leading-relaxed"
            />
          </div>
        </section>

        {/* ---------------- column 3: IC sheet ---------------- */}
        <section className="space-y-4">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <p className="label">IC sheet</p>
              <span className="text-xs text-muted">{filledCount}/{requiredCount} required filled</span>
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
          </div>
        </section>
      </div>

      {/* ---------------- wrap-up ---------------- */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="label">Screening summary</p>
            <button onClick={runSummary} disabled={!!busy} className="btn-primary py-1.5">
              {busy === "summary" ? "Writing…" : summary ? "Regenerate" : "Wrap up the call"}
            </button>
          </div>
          {(missing.length > 0 || missingExtras.length > 0) && callStarted && (
            <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
              <div className="font-medium text-amber-900">Before you hang up, you haven&apos;t covered:</div>
              <ul className="mt-1 list-disc pl-5 text-amber-900/90">
                {missing.map((q) => <li key={q.key}>{q.recruiterOnly ? `Q${q.n} comms rating (your call)` : `Q${q.n}: ${q.ask || q.label}`}</li>)}
                {missingExtras.map((q) => <li key={q}>{q}</li>)}
              </ul>
            </div>
          )}
          {busy === "summary" && <Thinking text="Scoring fit against the JD and checking the SOP rules…" />}
          {summary && busy !== "summary" && (
            <div className="mt-4 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <FitBadge score={summary.fitScore} />
                <p className="leading-relaxed">{summary.fitRationale}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Flags title="Green flags" items={summary.greenFlags} tone="green" />
                <Flags title="Red flags" items={summary.redFlags} tone="red" />
              </div>
              <div className="rounded-xl bg-paper p-3">
                <div className="label">Next step</div>
                <p className="mt-1">{summary.nextStep}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-muted">Suggested status:</span>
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
            <p className="label">Dashboard write-up (team IC format)</p>
            <div className="flex items-center gap-2">
              <input value={recruiter} onChange={(e) => setRecruiter(e.target.value)} className="input w-36 py-1.5" aria-label="Recruiter name" />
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
          <pre className="mt-3 max-h-[420px] overflow-auto whitespace-pre-wrap rounded-xl bg-paper p-3 font-mono text-[12px] leading-relaxed">{writeUp}</pre>
        </section>
      </div>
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
            {filled ? (
              <span className="font-medium">{answer!.value}</span>
            ) : (
              <span className="text-muted/70">{state === "missing" ? "Not asked yet" : "-"}</span>
            )}
            {props.hint && <span className={`ml-2 chip ${props.hintBad ? "bg-rose-50 text-rose-700 ring-rose-200" : "bg-slate-50 text-slate-600 ring-slate-200"}`}>{props.hint}</span>}
          </button>
        )}
        {filled && answer?.evidence && (
          <div className="mt-0.5 truncate text-[11px] text-muted" title={answer.evidence}>“{answer.evidence}”</div>
        )}
        {answer?.unverified && <div className="text-[11px] text-amber-700">Couldn&apos;t match a quote in the transcript. Double-check.</div>}
        {answer?.source === "recruiter" && <div className="text-[11px] text-muted">edited by you</div>}
      </div>
    </li>
  );
}

function Flags({ title, items, tone }: { title: string; items: string[]; tone: "green" | "red" }) {
  return (
    <div className={`rounded-xl p-3 ${tone === "green" ? "bg-emerald-50" : "bg-rose-50"}`}>
      <div className={`text-xs font-semibold ${tone === "green" ? "text-emerald-800" : "text-rose-800"}`}>{title}</div>
      <ul className="mt-1 space-y-1">
        {items.length ? items.map((f, i) => <li key={i}>• {f}</li>) : <li className="text-muted">None</li>}
      </ul>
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
