"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import demo from "@/domain/demo-timeline.json";
import type { Answer, Answers, Audit, IcKey, Prep, Status, Summary } from "@/domain/ic";
import type { StepCost } from "@/server/repositories/AiUsageRepository";
import type { CandidateWithJob, EventRow, Recording } from "@/server/repositories/models";

export type Screen = CandidateWithJob & { events: EventRow[]; recordings: Recording[]; aiCost: StepCost[]; demoEmail?: boolean };
type Busy = null | "prep" | "extract" | "summary" | "email" | "audit";

/* eslint-disable @typescript-eslint/no-explicit-any */
type SpeechRec = any;

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: init?.body instanceof FormData ? undefined : { "content-type": "application/json" } });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data as T;
}

/** All state and actions for one candidate screen. Components only render. */
export function useScreen(initial: Screen) {
  const [c, setC] = useState<Screen>(initial);
  const [answers, setAnswers] = useState<Answers>(initial.answers ?? {});
  const [transcript, setTranscript] = useState(initial.transcript ?? "");
  const [interim, setInterim] = useState("");
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [demoRunning, setDemoRunning] = useState(false);
  const [speed, setSpeed] = useState(1.5);
  /** Script steps the caller ticked during the call (no AI runs while the call is live). */
  const [ticked, setTicked] = useState<number[]>([]);
  const [micWaiting, setMicWaiting] = useState(false);
  const tick = (i: number) => setTicked((t) => (t.includes(i) ? t.filter((x) => x !== i) : [...t, i]));

  const base = `/api/candidates/${initial.id}`;
  const rec = useRef<SpeechRec>(null);
  const media = useRef<MediaRecorder | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const callStart = useRef(0);
  const lastExtracted = useRef(initial.transcript ?? "");
  const inFlight = useRef(false);
  const latest = useRef({ transcript, answers });
  useEffect(() => {
    latest.current = { transcript, answers };
  }, [transcript, answers]);

  const run = useCallback(async <T,>(kind: Busy, fn: () => Promise<T>): Promise<T | undefined> => {
    setBusy(kind);
    setError(null);
    try {
      return await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }, []);

  const refresh = useCallback(async () => {
    const fresh = await api<Screen>(base).catch(() => null);
    if (fresh) setC(fresh);
    return fresh;
  }, [base]);

  /* ---------- AI ---------- */
  const prep = useCallback(
    () => run("prep", async () => {
      const r = await api<{ prep: Prep }>(`${base}/prep`, { method: "POST" });
      setC((x) => ({ ...x, prep: r.prep }));
      refresh();
    }),
    [base, run, refresh],
  );

  /** One AI pass over the whole transcript. `force` re-reads a transcript that was already read (the button). */
  const extract = useCallback(async (force = false) => {
    const { transcript: t, answers: a } = latest.current;
    if (!t.trim() || inFlight.current || (!force && t === lastExtracted.current)) return;
    inFlight.current = true;
    setBusy("extract");
    try {
      const r = await api<{ answers: Answers }>(`${base}/extract`, { method: "POST", body: JSON.stringify({ transcript: t, answers: a }) });
      lastExtracted.current = t;
      setAnswers(r.answers);
      refresh(); // AI cost and activity update
    } catch (e) {
      setError((e as Error).message);
    } finally {
      inFlight.current = false;
      setBusy(null);
    }
  }, [base, refresh]);

  const summarize = useCallback(async () => {
    await extract();
    await run("summary", async () => {
      const r = await api<{ summary: Summary }>(`${base}/summary`, { method: "POST" });
      setC((x) => ({ ...x, summary: r.summary }));
      refresh();
    });
  }, [base, extract, run, refresh]);

  const audit = useCallback(
    () => run("audit", async () => {
      const r = await api<{ audit: Audit }>(`${base}/audit`, { method: "POST" });
      setC((x) => ({ ...x, audit: r.audit }));
      refresh();
    }),
    [base, run, refresh],
  );

  /* ---------- edits & status ---------- */
  const saveAnswers = useCallback(
    (next: Answers) => {
      setAnswers(next);
      api(base, { method: "PATCH", body: JSON.stringify({ answers: next }) }).catch((e) => setError(e.message));
    },
    [base],
  );
  const manual = (value: string): Answer => ({ value: value || null, evidence: null, source: "recruiter" });
  const editAnswer = (key: IcKey, value: string) => saveAnswers({ ...latest.current.answers, [key]: manual(value) });
  const editExtra = (q: string, value: string) =>
    saveAnswers({ ...latest.current.answers, extra: { ...(latest.current.answers.extra ?? {}), [q]: manual(value) } });

  const setStatus = useCallback(
    async (s: Status) => {
      setC((x) => ({ ...x, status: s }));
      await api(base, { method: "PATCH", body: JSON.stringify({ status: s }) }).catch((e) => setError(e.message));
      refresh();
    },
    [base, refresh],
  );

  const saveTranscript = () => api(base, { method: "PATCH", body: JSON.stringify({ transcript }) }).catch(() => {});

  /* ---------- calls ---------- */
  const logCall = (body: object) => api(`${base}/call`, { method: "POST", body: JSON.stringify(body) });

  const uploadRecording = async (blob: Blob, durationSec: number, source: "mic" | "demo") => {
    const fd = new FormData();
    fd.set("audio", blob, source === "demo" ? "demo.m4a" : "call.webm");
    fd.set("durationSec", String(durationSec));
    fd.set("source", source);
    await api(`${base}/recordings`, { method: "POST", body: fd }).catch((e) => setError(e.message));
  };

  async function startCall() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return setError("Live transcription needs Chrome or Edge. You can paste a transcript instead.");
    let stream: MediaStream;
    setMicWaiting(true);
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setMicWaiting(false);
      return setError("Microphone permission was denied.");
    }
    setMicWaiting(false);
    const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "";
    const mr = new MediaRecorder(stream, { mimeType: mime || undefined, audioBitsPerSecond: 32000 });
    const chunks: Blob[] = [];
    mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    mr.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      const dur = Math.round((Date.now() - callStart.current) / 1000);
      await uploadRecording(new Blob(chunks, { type: mr.mimeType || "audio/webm" }), dur, "mic");
      await logCall({ type: "ended", durationSec: dur });
      refresh();
    };
    mr.start(1000);
    media.current = mr;

    const r: SpeechRec = new SR();
    r.lang = "en-IN";
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (ev: any) => {
      let fin = "";
      let tmp = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) fin += ev.results[i][0].transcript.trim() + "\n";
        else tmp += ev.results[i][0].transcript;
      }
      if (fin) setTranscript((t) => t + fin);
      setInterim(tmp);
    };
    r.onend = () => {
      if (rec.current === r) return r.start(); // Chrome stops on silence; keep listening until End call
      setTimeout(summarize, 400); // the call ended: read the whole call once (IC fill), then write the summary
    };
    rec.current = r;
    r.start();
    callStart.current = Date.now();
    setListening(true);
    logCall({ type: "started" });
  }

  function endCall() {
    const r = rec.current;
    rec.current = null;
    r?.stop();
    media.current?.stop();
    media.current = null;
    setListening(false);
    if (interim.trim()) setTranscript((t) => t + interim.trim() + "\n"); // keep words the browser hadn't finalised
    setInterim("");
    // the post-call fill runs from r.onend, after the browser delivers the final words
  }

  /** Demo: real audio plays; transcript lines appear in sync; recording is saved at the end. */
  async function playDemo() {
    setTranscript("");
    setAnswers({});
    setTicked([]);
    lastExtracted.current = "";
    setDemoRunning(true);
    const a = new Audio("/demo/demo-call.m4a");
    a.playbackRate = speed;
    audio.current = a;
    let shown = 0;
    a.ontimeupdate = () => {
      while (shown < demo.timeline.length && demo.timeline[shown].t <= a.currentTime) {
        const line = demo.timeline[shown++].line;
        setTranscript((t) => t + line + "\n");
      }
    };
    a.onended = async () => {
      setTranscript(demo.timeline.map((l) => l.line).join("\n") + "\n");
      setDemoRunning(false);
      audio.current = null;
      setTimeout(summarize, 200);
      try {
        await logCall({ type: "ended", durationSec: demo.duration });
        const blob = await (await fetch("/demo/demo-call.m4a")).blob();
        await uploadRecording(new Blob([blob], { type: "audio/mp4" }), demo.duration, "demo");
      } catch (e) {
        setError((e as Error).message);
      }
      refresh();
    };
    try {
      await a.play(); // start audio first, inside the click, so the browser never blocks autoplay
    } catch {
      setDemoRunning(false);
      audio.current = null;
      setError("The browser blocked audio playback. Click Play demo call again.");
      return;
    }
    logCall({ type: "started", demo: true }).catch(() => {});
  }

  function skipDemo() {
    const a = audio.current;
    if (!a) return;
    a.pause();
    a.onended?.(new Event("ended"));
  }

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = speed;
  }, [speed]);

  const simulateEmail = () =>
    run("email", async () => {
      await api(`${base}/simulate-email`, { method: "POST" });
      await refresh();
    });

  const callStarted = transcript.trim().length > 0;
  const hasResume = !!(c.resume_path || c.resume_text);
  const extraQuestions = useMemo(
    () => [...c.job.extra_questions, ...(c.prep?.gaps.slice(0, 1).map((g) => g.question) ?? []), ...(c.prep?.roleQuestions.map((r) => r.question) ?? [])],
    [c.job.extra_questions, c.prep],
  );

  return {
    c, answers, transcript, setTranscript, interim, busy, error, listening, demoRunning, speed, setSpeed,
    callStarted, hasResume, extraQuestions, ticked, tick, demoEmail: !!initial.demoEmail, micWaiting,
    prep, extract, summarize, audit, editAnswer, editExtra, setStatus, saveTranscript,
    startCall, endCall, playDemo, skipDemo, simulateEmail,
  };
}

export type ScreenState = ReturnType<typeof useScreen>;
