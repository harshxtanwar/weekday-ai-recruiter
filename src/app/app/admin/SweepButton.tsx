"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SweepButton() {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function run() {
    setBusy(true);
    try {
      const r = await fetch("/api/agents/resume-sweep", { method: "POST" }).then((x) => x.json());
      setMsg(r.error ? r.error : `Checked ${r.checked} waiting candidate(s). Attached: ${r.attached.length ? r.attached.join(", ") : "none"}.`);
      router.refresh();
    } catch {
      setMsg("The sweep could not run. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button onClick={run} disabled={busy} className="btn-ghost">{busy ? "Sweeping…" : "Run resume sweep now"}</button>
      {msg && <span className="text-sm text-muted">{msg}</span>}
    </div>
  );
}
