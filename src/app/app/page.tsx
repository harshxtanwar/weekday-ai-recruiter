import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { SyncAdmin } from "@/components/AdminToggle";
import { CallerCards, DayReview } from "@/components/Metrics";
import { FitBadge, StatusChip } from "@/components/StatusChip";
import { STATUSES, icCompleteness } from "@/domain/ic";
import { CURRENT_CALLER, metrics, repo } from "@/server/container";

export default function QueuePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <SyncAdmin on={false} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label">Caller · {CURRENT_CALLER}</p>
          <h1 className="text-3xl font-semibold tracking-tight">Call queue</h1>
          <p className="mt-1 text-sm text-muted">Candidates who replied “interested”. Each call collects the 15-question IC (info call) for the client.</p>
        </div>
        <Link href="/app/new" className="btn-primary">+ Add candidate</Link>
      </div>
      <Suspense fallback={<p className="mt-8 text-sm text-muted">Loading…</p>}>
        <Queue />
      </Suspense>
    </div>
  );
}

async function Queue() {
  await connection();
  const rows = await repo.candidates.list(CURRENT_CALLER);
  const m = await metrics.forCaller(CURRENT_CALLER, rows);
  const groups = STATUSES.map((s) => ({ status: s, rows: rows.filter((r) => r.status === s) })).filter((g) => g.rows.length);

  return (
    <div className="mt-6 space-y-6">
      <CallerCards m={m} />
      <DayReview m={m} />
      {groups.map((g) => (
        <section key={g.status}>
          <div className="mb-2 flex items-center gap-2">
            <StatusChip status={g.status} />
            <span className="text-xs text-muted">{g.rows.length}</span>
          </div>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[720px] table-fixed text-sm">
              <thead className="border-b border-line text-left text-xs text-muted">
                <tr>
                  <th className="w-[28%] px-4 py-2 font-medium">Candidate</th>
                  <th className="w-[26%] px-4 py-2 font-medium">Role</th>
                  <th className="w-[12%] px-4 py-2 font-medium">Resume</th>
                  <th className="w-[14%] px-4 py-2 font-medium">IC filled</th>
                  <th className="w-[8%] px-4 py-2 font-medium">Fit</th>
                  <th className="px-4 py-2" />
                </tr>
              </thead>
              <tbody>
                {g.rows.map((c) => {
                  const pct = icCompleteness(c.answers);
                  return (
                    <tr key={c.id} className="border-b border-line last:border-0 hover:bg-neutral-50">
                      <td className="px-4 py-3">
                        <Link href={`/app/c/${c.id}`} className="font-medium hover:underline">{c.name}</Link>
                        <div className="truncate text-xs text-muted">{c.caller_notes ?? c.phone}</div>
                      </td>
                      <td className="truncate px-4 py-3 text-neutral-700">{c.company} · {c.role}</td>
                      <td className="px-4 py-3">{c.resume_shared ? <span className="text-emerald-700">On file</span> : <span className="text-amber-700">Missing</span>}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1 w-14 overflow-hidden rounded-full bg-neutral-100"><div className="h-full bg-gold" style={{ width: `${pct}%` }} /></div>
                          <span className="text-xs text-muted">{pct}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">{c.summary ? <FitBadge score={c.summary.fitScore} /> : <span className="text-muted">—</span>}</td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`/app/c/${c.id}`} className="btn-ghost py-1.5">{c.status === "To be called" ? "Call" : "Open"}</Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
