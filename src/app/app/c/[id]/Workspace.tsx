"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useAdmin } from "@/components/AdminToggle";
import { StatusChip } from "@/components/StatusChip";
import { STATUSES, type Status } from "@/domain/ic";
import { CallBrief } from "./parts/CallBrief";
import { IcSheet } from "./parts/IcSheet";
import { LiveCall } from "./parts/LiveCall";
import { History, QaPanel, WrapUp } from "./parts/WrapUp";
import { useScreen, type Screen } from "./useScreen";

export default function Workspace({ initial, caller }: { initial: Screen; caller: string }) {
  const s = useScreen(initial);
  const admin = useAdmin();
  const { c } = s;
  const { prep } = s;

  // Write the call script automatically the first time a candidate with a resume is opened.
  const autoPrepped = useRef(false);
  useEffect(() => {
    if (!autoPrepped.current && !c.prep && s.hasResume && c.status === "To be called") {
      autoPrepped.current = true;
      prep();
    }
  }, [c.prep, c.status, s.hasResume, prep]);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link href={admin ? "/app/admin" : "/app"} className="text-sm text-muted hover:text-ink">← {admin ? "Team" : "Queue"}</Link>
        <h1 className="text-2xl font-semibold tracking-tight">{c.name}</h1>
        <span className="text-sm text-muted">{c.job.company} · {c.job.role}</span>
        <StatusChip status={c.status} />
        {admin && <span className="text-xs text-muted">Caller: {c.caller}</span>}
        <div className="ml-auto flex items-center gap-2">
          {c.phone && <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="btn-ghost py-1.5">{c.phone}</a>}
          <select className="input w-auto py-1.5" value={c.status} onChange={(e) => s.setStatus(e.target.value as Status)}>
            {STATUSES.map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>
      </div>
      {s.error && <p className="mt-3 rounded-lg bg-rose-50 px-4 py-2 text-sm text-rose-700">{s.error}</p>}

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.05fr_1fr_1.05fr]">
        <CallBrief s={s} caller={caller} />
        <LiveCall s={s} />
        <IcSheet s={s} caller={caller} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.05fr_1fr_1.05fr]">
        <WrapUp s={s} />
        <History s={s} />
        {admin ? <QaPanel s={s} /> : <div className="hidden lg:block" />}
      </div>
    </div>
  );
}
