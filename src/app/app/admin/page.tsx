import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AiCostTable } from "@/components/AiCost";
import { StatusChip } from "@/components/StatusChip";
import { evidenceCoverage, icCompleteness } from "@/domain/ic";
import { metrics, repo } from "@/server/container";
import { CONVERSION_TARGET, DAILY_DIAL_TARGET } from "@/server/services/MetricsService";
import { SyncAdmin } from "@/components/AdminToggle";
import SweepButton from "./SweepButton";

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <SyncAdmin on />
      <p className="label">Admin</p>
      <h1 className="text-3xl font-semibold tracking-tight">Team today</h1>
      <p className="mt-1 text-sm text-muted">Who is behind, and whose data can&apos;t be trusted. Red = below target.</p>
      <Suspense fallback={<p className="mt-8 text-sm text-muted">Loading…</p>}>
        <Team />
      </Suspense>
    </div>
  );
}

const bad = (cond: boolean) => (cond ? "text-rose-600 font-medium" : "");

async function Team() {
  await connection();
  const rows = await repo.candidates.list();
  const team = await metrics.team(rows);
  const [aiSteps, aiPer, aiByCaller] = await Promise.all([repo.usage.byStep(), repo.usage.perCandidate(), repo.usage.byCaller()]);
  /** Plain reasons an admin should look at a caller today. */
  const reviewFlags = (caller: string, contradictions: number) => {
    const mine = rows.filter((r) => r.caller === caller);
    const gaps = mine.filter((r) => r.status === "Completed all info" && icCompleteness(r.answers) < 100).length;
    const typed = mine.filter((r) => r.transcript && (evidenceCoverage(r.answers) ?? 100) < 50).length;
    return [
      contradictions > 0 && `${contradictions} answer${contradictions > 1 ? "s" : ""} contradict the call`,
      typed > 0 && `${typed} call${typed > 1 ? "s" : ""} mostly typed, not from the call`,
      gaps > 0 && `${gaps} marked complete with gaps`,
    ].filter(Boolean) as string[];
  };
  const toReview = rows
    .filter((r) => r.transcript && (r.status === "Completed all info" || r.status === "Resume follow up"))
    .sort((a, b) => (evidenceCoverage(a.answers) ?? 100) - (evidenceCoverage(b.answers) ?? 100));

  return (
    <div className="mt-6 space-y-8">
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-line text-left text-xs text-muted">
            <tr>
              <th className="px-4 py-2 font-medium">Caller</th>
              <th className="px-4 py-2 font-medium">Attempted</th>
              <th className="px-4 py-2 font-medium">Dials / {DAILY_DIAL_TARGET}</th>
              <th className="px-4 py-2 font-medium">Converted (≥{CONVERSION_TARGET}%)</th>
              <th className="px-4 py-2 font-medium">Questions answered</th>
              <th className="px-4 py-2 font-medium">Matches the call</th>
              <th className="px-4 py-2 font-medium">QA contradictions</th>
              <th className="px-4 py-2 font-medium">AI cost</th>
              <th className="px-4 py-2 font-medium">Needs review</th>
              <th className="px-4 py-2 font-medium">Most missed</th>
            </tr>
          </thead>
          <tbody>
            {team.map((m) => (
              <tr key={m.caller} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-medium">{m.caller}</td>
                <td className="px-4 py-3">{m.attempted} / {m.assigned}</td>
                <td className="px-4 py-3">{m.dials}</td>
                <td className={`px-4 py-3 ${bad(m.conversion < CONVERSION_TARGET)}`}>{m.conversion}%</td>
                <td className={`px-4 py-3 ${bad((m.avgCompleteness ?? 100) < 90)}`}>{m.avgCompleteness != null ? `${m.avgCompleteness}%` : "—"}</td>
                <td className={`px-4 py-3 ${bad((m.evidence ?? 100) < 90)}`}>{m.evidence != null ? `${m.evidence}%` : "—"}</td>
                <td className={`px-4 py-3 ${bad(m.contradictions > 0)}`}>{m.contradictions}</td>
                <td className="px-4 py-3">{aiByCaller.get(m.caller) ? `₹${Math.round(aiByCaller.get(m.caller)!.cost_usd * 85)}` : "—"}</td>
                <td className="px-4 py-3 text-xs">{reviewFlags(m.caller, m.contradictions).map((f) => <div key={f} className="font-medium text-rose-600">{f}</div>)}{reviewFlags(m.caller, m.contradictions).length === 0 && <span className="text-muted">—</span>}</td>
                <td className="px-4 py-3 text-xs text-muted">{m.mostMissed.map((x) => x.label).join(", ") || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="-mt-5 grid gap-1 text-xs text-muted sm:grid-cols-2">
        <div><dt className="inline font-medium text-ink">Questions answered:</dt> <dd className="inline">share of the required IC questions filled on converted calls.</dd></div>
        <div><dt className="inline font-medium text-ink">Matches the call:</dt> <dd className="inline">share of written answers whose quote is found in the call transcript. Typed-in answers don&apos;t count.</dd></div>
      </dl>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">Resume agent</h2>
        <p className="mb-3 text-sm text-muted">
          Watches replies to outbound campaigns for resume PDFs and links. Attaches only a newer PDF than the one on file; links are logged for the caller.
          Runs on every reply (email webhook). The sweep re-checks every “Resume follow up” profile; in production a scheduler runs it every 3 hours.
        </p>
        <SweepButton />
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">AI cost</h2>
        <p className="text-sm text-muted">
          Measured from every Claude API call. {aiPer.candidates} candidate{aiPer.candidates === 1 ? "" : "s"} · avg ₹{Math.round(aiPer.avg_usd * 85)} per candidate.
        </p>
        <div className="card mt-3 p-4"><AiCostTable rows={aiSteps} /></div>
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">Completed calls to review</h2>
        <p className="text-sm text-muted">Sorted by lowest match. Open a call to read the transcript (and play the recording when there is one) and run the QA check.</p>
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-line text-left text-xs text-muted">
              <tr>
                <th className="px-4 py-2 font-medium">Candidate</th>
                <th className="px-4 py-2 font-medium">Caller</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Answered</th>
                <th className="px-4 py-2 font-medium">Matches call</th>
                <th className="px-4 py-2 font-medium">QA</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {toReview.map((c) => (
                <tr key={c.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3"><Link href={`/app/c/${c.id}`} className="font-medium hover:underline">{c.name}</Link></td>
                  <td className="px-4 py-3">{c.caller}</td>
                  <td className="px-4 py-3"><StatusChip status={c.status} /></td>
                  <td className="px-4 py-3">{icCompleteness(c.answers)}%</td>
                  <td className="px-4 py-3">{evidenceCoverage(c.answers) != null ? `${evidenceCoverage(c.answers)}%` : "—"}</td>
                  <td className="px-4 py-3 text-xs">
                    {c.audit ? (
                      c.audit.items.some((i) => i.verdict === "contradicted")
                        ? <span className="font-medium text-rose-600">{c.audit.items.filter((i) => i.verdict === "contradicted").length} contradicted</span>
                        : <span className="text-emerald-700">All match</span>
                    ) : <span className="text-muted">Not checked</span>}
                  </td>
                  <td className="px-4 py-3 text-right"><Link href={`/app/c/${c.id}`} className="btn-ghost py-1 text-xs">Review</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
