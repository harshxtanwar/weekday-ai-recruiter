import type { AiStep, TokenUsage } from "@/domain/pricing";
import { sql } from "../db";

export type StepCost = { step: AiStep; calls: number; input: number; output: number; cost_usd: number; avg_ms: number };

/** One row per Claude call: tokens, cost and latency, linked to the candidate. */
export class AiUsageRepository {
  async log(candidateId: number, step: AiStep, model: string, u: TokenUsage, costUsd: number, ms: number) {
    await sql()`insert into ai_calls (candidate_id, step, model, input_tokens, output_tokens, cache_read_tokens, cache_write_tokens, cost_usd, duration_ms)
      values (${candidateId}, ${step}, ${model}, ${u.input}, ${u.output}, ${u.cacheRead}, ${u.cacheWrite}, ${costUsd}, ${ms})`;
  }

  /** Per-step totals, for one candidate or for everything. */
  async byStep(candidateId?: number): Promise<StepCost[]> {
    const rows = candidateId
      ? await sql()`select step, count(*)::int as calls, sum(input_tokens)::int as input, sum(output_tokens)::int as output,
          sum(cost_usd)::float as cost_usd, avg(duration_ms)::int as avg_ms from ai_calls where candidate_id = ${candidateId} group by step`
      : await sql()`select step, count(*)::int as calls, sum(input_tokens)::int as input, sum(output_tokens)::int as output,
          sum(cost_usd)::float as cost_usd, avg(duration_ms)::int as avg_ms from ai_calls group by step`;
    return rows as StepCost[];
  }

  /** AI spend per caller (operator), via the candidate each call was for. */
  async byCaller(): Promise<Map<string, { calls: number; cost_usd: number }>> {
    const rows = (await sql()`select c.caller, count(*)::int as calls, sum(a.cost_usd)::float as cost_usd
      from ai_calls a join candidates c on c.id = a.candidate_id group by c.caller`) as { caller: string; calls: number; cost_usd: number }[];
    return new Map(rows.map((r) => [r.caller, { calls: r.calls, cost_usd: r.cost_usd }]));
  }

  /** Average AI cost per candidate who has had at least one AI call. */
  async perCandidate(): Promise<{ candidates: number; avg_usd: number; total_usd: number }> {
    const [r] = (await sql()`select count(distinct candidate_id)::int as candidates,
        coalesce(sum(cost_usd), 0)::float as total_usd from ai_calls`) as { candidates: number; total_usd: number }[];
    return { ...r, avg_usd: r.candidates ? r.total_usd / r.candidates : 0 };
  }
}
