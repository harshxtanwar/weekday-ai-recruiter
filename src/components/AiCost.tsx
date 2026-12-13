import { STEP_LABEL, USD_TO_INR, type AiStep } from "@/domain/pricing";
import type { StepCost } from "@/server/repositories/AiUsageRepository";

const ORDER: AiStep[] = ["prep", "extract", "summary", "audit"];
/** Shown in rupees (USD × 85), like the rest of the product. */
const usd = (n: number) => `₹${(n * 85).toFixed(n * 85 < 10 ? 1 : 0)}`;
const k = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));

/** Measured Claude usage, per product step. Source: the ai_calls table (one row per API call). */
export function AiCostTable({ rows, title }: { rows: StepCost[]; title?: string }) {
  const total = rows.reduce((s, r) => s + r.cost_usd, 0);
  const sorted = ORDER.map((s) => rows.find((r) => r.step === s)).filter((r): r is StepCost => !!r);
  if (!sorted.length) return <p className="text-sm text-muted">No AI calls yet.</p>;
  return (
    <div>
      {title && <div className="mb-1 text-xs font-medium text-muted">{title}</div>}
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-muted">
          <tr>
            <th className="py-1 font-medium">Step</th>
            <th className="py-1 text-right font-medium">Calls</th>
            <th className="py-1 text-right font-medium">Tokens in / out</th>
            <th className="py-1 text-right font-medium">Avg time</th>
            <th className="py-1 text-right font-medium">Cost</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={r.step} className="border-t border-line">
              <td className="py-1.5">{STEP_LABEL[r.step]}</td>
              <td className="py-1.5 text-right">{r.calls}</td>
              <td className="py-1.5 text-right font-mono text-xs">{k(r.input)} / {k(r.output)}</td>
              <td className="py-1.5 text-right">{(r.avg_ms / 1000).toFixed(1)}s</td>
              <td className="py-1.5 text-right">{usd(r.cost_usd)}</td>
            </tr>
          ))}
          <tr className="border-t border-line font-medium">
            <td className="py-1.5">Total</td>
            <td className="py-1.5 text-right">{sorted.reduce((s, r) => s + r.calls, 0)}</td>
            <td />
            <td />
            <td className="py-1.5 text-right">{usd(total)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
