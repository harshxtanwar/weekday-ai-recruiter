import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { FitBadge, StatusChip } from "@/components/StatusChip";
import { listCandidates, type CandidateRow } from "@/lib/db";
import { IC_QUESTIONS, STATUSES, type Status } from "@/lib/ic";

export default function QueuePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label">Recruiter view</p>
          <h1 className="font-serif text-4xl">Today&apos;s call queue</h1>
          <p className="mt-1 text-sm text-muted">
            Everything a caller needs, in one tab: queue, prep, live call co-pilot, write-up.
          </p>
        </div>
        <Link href="/app/new" className="btn-primary">+ New screen</Link>
      </div>
      <Suspense fallback={<div className="mt-8 text-sm text-muted">Loading queue…</div>}>
        <Queue />
      </Suspense>
    </div>
  );
}

function completion(c: CandidateRow) {
  const needed = IC_QUESTIONS.filter((q) => !q.optional);
  const done = needed.filter((q) => c.answers?.[q.key]?.value).length;
  return Math.round((done / needed.length) * 100);
}

async function Queue() {
  await connection();
  const rows = await listCandidates();
  const counts = Object.fromEntries(STATUSES.map((s) => [s, rows.filter((r) => r.status === s).length])) as Record<Status, number>;
  const attempted = rows.filter((r) => r.status !== "To be called").length;
  const converted = rows.filter((r) => r.status === "Completed all info" || r.status === "Resume follow up").length;

  const groups = STATUSES.filter((s) => counts[s] > 0).map((s) => ({ status: s, rows: rows.filter((r) => r.status === s) }));

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="In queue" value={rows.length} />
        <Stat label="To be called" value={counts["To be called"]} />
        <Stat label="Attempted today" value={attempted} />
        <Stat label="Conversion (team target 80%)" value={attempted ? `${Math.round((converted / attempted) * 100)}%` : "-"} />
      </div>

      <div className="mt-8 space-y-8">
        {groups.map((g) => (
          <section key={g.status}>
            <div className="mb-2 flex items-center gap-2">
              <StatusChip status={g.status} />
              <span className="text-xs text-muted">{g.rows.length}</span>
            </div>
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="border-b border-line text-left text-xs text-muted">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Candidate</th>
                    <th className="px-4 py-2.5 font-medium">Company - role</th>
                    <th className="px-4 py-2.5 font-medium">Resume</th>
                    <th className="px-4 py-2.5 font-medium">IC filled</th>
                    <th className="px-4 py-2.5 font-medium">Fit</th>
                    <th className="px-4 py-2.5 font-medium">Caller notes</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {g.rows.map((c) => (
                    <tr key={c.id} className="border-b border-line last:border-0 hover:bg-paper/60">
                      <td className="px-4 py-3">
                        <div className="font-medium">{c.name}</div>
                        <div className="text-xs text-muted">{c.phone}</div>
                      </td>
                      <td className="px-4 py-3">{c.company} - {c.role}</td>
                      <td className="px-4 py-3">
                        {c.resume_shared ? <span className="text-emerald-700">On file</span> : <span className="text-amber-700">Missing</span>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-line">
                            <div className="h-full bg-gold" style={{ width: `${completion(c)}%` }} />
                          </div>
                          <span className="text-xs text-muted">{completion(c)}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">{c.summary ? <FitBadge score={c.summary.fitScore} /> : <span className="text-xs text-muted">-</span>}</td>
                      <td className="max-w-56 truncate px-4 py-3 text-xs text-muted">{c.caller_notes ?? ""}</td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`/app/c/${c.id}`} className="btn-ghost py-1.5">
                          {c.status === "To be called" ? "Prep & call" : "Open"}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
        {rows.length === 0 && <p className="text-sm text-muted">No candidates yet. Start a new screen.</p>}
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card px-4 py-3">
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}
