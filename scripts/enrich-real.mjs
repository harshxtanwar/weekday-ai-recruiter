// One-off: run the product's own AI on each real (de-identified) call and save the result,
// so `setup-db --reset` can restore it without paying for AI again.
// Usage: node --env-file=.env.local scripts/enrich-real.mjs [baseUrl]
import { writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import { REAL_CANDIDATES } from "./real-data.mjs";

const BASE = process.argv[2] ?? "http://localhost:3123";
const sql = neon(process.env.DATABASE_URL);

async function post(path, body) {
  const res = await fetch(BASE + path, { method: body ? "POST" : "POST", headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json();
  if (!res.ok) throw new Error(`${path}: ${data.error ?? res.status}`);
  return data;
}

const out = {};
for (const c of REAL_CANDIDATES.filter((x) => x.transcript)) {
  const [row] = await sql`select id, answers from candidates where name = ${c.name}`;
  const { answers } = await post(`/api/candidates/${row.id}/extract`, { transcript: c.transcript + "\n", answers: row.answers ?? {} });

  // Fill what the AI could not find in the call (resume backfill, caller's judgement) from the reviewed write-up.
  const merged = { ...answers, extra: { ...(answers.extra ?? {}) } };
  let typed = 0;
  for (const [k, v] of Object.entries(c.answers ?? {})) {
    if (k === "extra") continue;
    if (!merged[k]?.value) { merged[k] = v; typed++; }
  }
  for (const [q, v] of Object.entries(c.answers?.extra ?? {})) {
    if (!merged.extra[q]?.value) { merged.extra[q] = v; typed++; }
  }
  await fetch(`${BASE}/api/candidates/${row.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ answers: merged }) });
  const { summary } = await post(`/api/candidates/${row.id}/summary`);
  const quoted = Object.entries(merged).filter(([k, v]) => k !== "extra" && v?.evidence).length;
  console.log(`${c.name.padEnd(22)} quoted from call: ${quoted}  typed from write-up: ${typed}  fit: ${summary.fitScore}`);
  out[c.slug] = { answers: merged, summary };
}
writeFileSync(new URL("./data/real-ai.json", import.meta.url), JSON.stringify(out, null, 1));
console.log(`Saved ${Object.keys(out).length} to scripts/data/real-ai.json`);
