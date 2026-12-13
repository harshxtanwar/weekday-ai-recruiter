import { IC_QUESTIONS, evidenceCoverage, icCompleteness, requiredKeys, shortLabel } from "@/domain/ic";
import { sql } from "../db";
import type { CandidateRow } from "../repositories/models";

/** 40 candidates a day takes 50-60 dials (team numbers, Dec 2026). */
export const DAILY_DIAL_TARGET = 50;
export const CONVERSION_TARGET = 80;

export type CallerDay = {
  caller: string;
  assigned: number; // candidates in this caller's queue
  attempted: number; // candidates dialled at least once today
  connected: number; // candidates who picked up today
  converted: number; // Completed all info + Resume follow up
  conversion: number; // converted / assigned, % (the team's 80% target)
  dials: number; // total dial attempts today
  avgCompleteness: number | null; // IC completeness on converted calls
  evidence: number | null; // % of written answers backed by a transcript quote
  avgWrapupSec: number | null; // hang-up → status set
  contradictions: number; // from admin QA audits
  mostMissed: { label: string; count: number }[];
};

type DayEvents = { caller: string; dials: number; attempted: number; connected: number; avg_wrapup: number | null };

/** All numbers on the queue and admin pages. Definitions live here, in one place. */
export class MetricsService {
  private async eventsToday(): Promise<DayEvents[]> {
    return (await sql()`
      with today as (
        select e.*, c.caller from events e join candidates c on c.id = e.candidate_id
        where e.created_at >= (date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata')
      )
      select caller,
        count(*) filter (where type = 'call_started')::int as dials,
        count(distinct candidate_id) filter (where type = 'call_started')::int as attempted,
        count(distinct candidate_id) filter (where type = 'call_ended')::int as connected,
        round(avg(detail::numeric) filter (where type = 'wrapup'))::int as avg_wrapup
      from today group by caller`) as DayEvents[];
  }

  private compute(caller: string, rows: CandidateRow[], ev: DayEvents | undefined): CallerDay {
    const converted = rows.filter((r) => r.status === "Completed all info" || r.status === "Resume follow up");
    const avg = (xs: (number | null)[]) => {
      const v = xs.filter((x): x is number => x != null);
      return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null;
    };
    const missed = new Map<string, number>();
    for (const r of converted) {
      for (const k of requiredKeys(r.answers ?? {})) {
        if (!r.answers?.[k]?.value) {
          const label = shortLabel(k);
          missed.set(label, (missed.get(label) ?? 0) + 1);
        }
      }
    }
    return {
      caller,
      assigned: rows.length,
      attempted: ev?.attempted ?? 0,
      connected: ev?.connected ?? 0,
      converted: converted.length,
      conversion: rows.length ? Math.round((converted.length / rows.length) * 100) : 0,
      dials: ev?.dials ?? 0,
      avgCompleteness: avg(converted.map((r) => icCompleteness(r.answers))),
      evidence: avg(converted.map((r) => evidenceCoverage(r.answers))),
      avgWrapupSec: ev?.avg_wrapup ?? null,
      contradictions: rows.reduce((n, r) => n + (r.audit?.items.filter((i) => i.verdict === "contradicted").length ?? 0), 0),
      mostMissed: [...missed.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([label, count]) => ({ label, count })),
    };
  }

  async forCaller(caller: string, rows: CandidateRow[]): Promise<CallerDay> {
    const ev = (await this.eventsToday()).find((e) => e.caller === caller);
    return this.compute(caller, rows, ev);
  }

  async team(rows: CandidateRow[]): Promise<CallerDay[]> {
    const ev = await this.eventsToday();
    const callers = [...new Set(rows.map((r) => r.caller))].sort();
    return callers.map((c) => this.compute(c, rows.filter((r) => r.caller === c), ev.find((e) => e.caller === c)));
  }
}
