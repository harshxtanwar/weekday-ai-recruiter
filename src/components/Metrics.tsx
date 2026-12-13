import type { CallerDay } from "@/server/services/MetricsService";
import { CONVERSION_TARGET, DAILY_DIAL_TARGET } from "@/server/services/MetricsService";

function Card({ label, value, sub, pct, good }: { label: string; value: string; sub: string; pct?: number; good?: boolean }) {
  return (
    <div className="card px-4 py-3">
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 text-2xl font-semibold tracking-tight">{value}</div>
      {pct != null && (
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-neutral-100">
          <div className={`h-full ${good ? "bg-emerald-500" : "bg-gold"}`} style={{ width: `${Math.min(100, pct)}%` }} />
        </div>
      )}
      <div className="mt-1.5 text-xs text-muted">{sub}</div>
    </div>
  );
}

/** Four numbers a caller watches all day. Definitions: MetricsService. */
export function CallerCards({ m }: { m: CallerDay }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Card label="Queue today" value={`${m.attempted} / ${m.assigned}`} sub={`candidates attempted · ${m.connected} picked up`} pct={m.assigned ? (m.attempted / m.assigned) * 100 : 0} good={m.attempted === m.assigned} />
      <Card label="Converted" value={`${m.conversion}%`} sub={`${m.converted} of ${m.assigned} assigned have full info (or only the resume pending) · target ${CONVERSION_TARGET}%`} pct={(m.conversion / CONVERSION_TARGET) * 100} good={m.conversion >= CONVERSION_TARGET} />
      <Card label="Dials" value={`${m.dials}`} sub={`target ${DAILY_DIAL_TARGET} per day`} pct={(m.dials / DAILY_DIAL_TARGET) * 100} good={m.dials >= DAILY_DIAL_TARGET} />
      <Card label="Wrap-up time" value={m.avgWrapupSec != null ? (m.avgWrapupSec >= 60 ? `${Math.floor(m.avgWrapupSec / 60)}m ${m.avgWrapupSec % 60}s` : `${m.avgWrapupSec}s`) : "—"} sub="hang-up → status set" />
    </div>
  );
}

/** End-of-day review: where the caller lost quality, in one glance. */
export function DayReview({ m }: { m: CallerDay }) {
  const tips: string[] = [];
  if (m.mostMissed.length) tips.push(`Most missed: ${m.mostMissed.map((x) => `${x.label} (${x.count})`).join(", ")}.`);
  if (m.evidence != null && m.evidence < 80) tips.push(`Only ${m.evidence}% of written answers match what the candidate said on the call.`);
  if (m.conversion < CONVERSION_TARGET && m.assigned - m.attempted > 0) tips.push(`${m.assigned - m.attempted} candidates not dialled yet.`);
  if (!tips.length) tips.push("Every converted call has all questions answered, each matching the call.");
  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold">Your day so far</h2>
        <span className="text-xs text-muted">
          Questions answered {m.avgCompleteness ?? "—"}% · answers matching the call {m.evidence ?? "—"}%
        </span>
      </div>
      <ul className="mt-2 space-y-1 text-sm text-neutral-700">{tips.map((t) => <li key={t}>• {t}</li>)}</ul>
    </div>
  );
}
