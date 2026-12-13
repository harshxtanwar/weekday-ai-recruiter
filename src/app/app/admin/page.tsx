import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AiCostTable } from "@/components/AiCost";
import { StatusChip } from "@/components/StatusChip";
import { evidenceCoverage, icCompleteness } from "@/domain/ic";
import { metrics, repo } from "@/server/container";
import { CONVERSION_TARGET, DAILY_DIAL_TARGET } from "@/server/services/MetricsService";
import AdminOn from "./AdminOn";
import QaButton from "./QaButton";

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <AdminOn />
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
  const [aiSteps, aiPer] = await Promise.all([repo.usage.byStep(), repo.usage.perCandidate()]);
  const toReview = rows.filter((r) => r.transcript && (r.status === "Completed all info" || r.status === "Resume follow up"));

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
              <th className="px-4 py-2 font-medium">IC complete</th>
              <th className="px-4 py-2 font-medium">Backed by call</th>
              <th className="px-4 py-2 font-medium">QA contradictions</th>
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
                <td className={`px-4 py-3 ${bad((m.evidence ?? 100) < 80)}`}>{m.evidence != null ? `${m.evidence}%` : "—"}</td>
                <td className={`px-4 py-3 ${bad(m.contradictions > 0)}`}>{m.contradictions}</td>
                <td className="px-4 py-3 text-xs text-muted">{m.mostMissed.map((x) => x.label).join(", ") || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">AI cost</h2>
        <p className="text-sm text-muted">
          Measured from every Claude API call. {aiPer.candidates} candidates · avg ${aiPer.avg_usd.toFixed(2)} (₹{Math.round(aiPer.avg_usd * 85)}) per candidate.
        </p>
        <div className="card mt-3 p-4"><AiCostTable rows={aiSteps} /></div>
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">Completed calls to verify</h2>
        <p className="text-sm text-muted">“Check” compares each written answer with what the candidate actually said on the call.</p>
        <div className="card mt-3 overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-line text-left text-xs text-muted">
              <tr>
                <th className="px-4 py-2 font-medium">Candidate</th>
                <th className="px-4 py-2 font-medium">Caller</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">IC</th>
                <th className="px-4 py-2 font-medium">Backed</th>
                <th className="px-4 py-2 font-medium">QA</th>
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
                  <td className="px-4 py-3"><QaButton id={c.id} audit={c.audit} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
