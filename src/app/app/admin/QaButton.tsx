"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Audit } from "@/domain/ic";

export default function QaButton({ id, audit }: { id: number; audit: Audit | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function check() {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/candidates/${id}/audit`, { method: "POST" });
    if (!res.ok) setError((await res.json()).error ?? "Failed");
    setBusy(false);
    router.refresh();
  }

  if (busy) return <span className="text-xs text-muted">Checking…</span>;
  if (error) return <span className="text-xs text-rose-600">{error}</span>;
  if (!audit) return <button onClick={check} className="btn-ghost py-1 text-xs">Check</button>;
  const bad = audit.items.filter((i) => i.verdict === "contradicted");
  const missing = audit.items.filter((i) => i.verdict === "not_in_transcript");
  return (
    <span className="text-xs">
      {bad.length ? <span className="font-medium text-rose-600">{bad.length} contradicted</span> : <span className="text-emerald-700">All match</span>}
      {missing.length > 0 && <span className="text-amber-700"> · {missing.length} never asked</span>}
    </span>
  );
}
