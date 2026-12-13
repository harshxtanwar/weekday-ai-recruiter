/** Claude API list prices, USD per million tokens (Dec 2026). Thinking tokens are billed as output. */
const PRICES: Record<string, { input: number; output: number; cacheRead: number; cacheWrite: number }> = {
  "claude-opus-5-5": { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 },
  "claude-sonnet-5-5": { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
};

export type TokenUsage = { input: number; output: number; cacheRead: number; cacheWrite: number };

export const USD_TO_INR = 85;

export function costUsd(model: string, u: TokenUsage): number {
  const p = PRICES[model] ?? PRICES["claude-opus-5-5"];
  return (u.input * p.input + u.output * p.output + u.cacheRead * p.cacheRead + u.cacheWrite * p.cacheWrite) / 1e6;
}

/** Which product step each AI call belongs to. */
export type AiStep = "prep" | "extract" | "summary" | "audit";

export const STEP_LABEL: Record<AiStep, string> = {
  prep: "Call script (JD × resume)",
  extract: "IC fill (after the call)",
  summary: "Summary for the AM",
  audit: "Admin QA check",
};
