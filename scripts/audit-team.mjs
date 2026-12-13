// One-off: run the admin QA check (and the summary) on the synthetic calls and save them, so the admin view
// shows contradictions from the start (a reset then costs nothing).
// Usage: node --env-file=.env.local scripts/audit-team.mjs [baseUrl]
import { writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const BASE = process.argv[2] ?? "http://localhost:3123";
const sql = neon(process.env.DATABASE_URL);
const rows = await sql`select id, name, caller from candidates where caller in ('Rakesh', 'Priya') and transcript is not null`;
const all = await sql`select id, name from candidates where caller <> 'Harshwardhan' and transcript is not null or name = 'Rohan Kapoor'`;
const out = {};
for (const r of rows) {
  const res = await fetch(`${BASE}/api/candidates/${r.id}/audit`, { method: "POST" });
  const { audit, error } = await res.json();
  if (error) { console.log(r.name, error); continue; }
  out[r.name] = audit;
  console.log(`${r.caller.padEnd(8)} ${r.name.padEnd(18)} contradicted: ${audit.items.filter((i) => i.verdict === "contradicted").length}`);
}
writeFileSync(new URL("./data/team-audit.json", import.meta.url), JSON.stringify(out, null, 1));

// Summaries for the synthetic calls too, so every past call shows a fit score and next step.
const sums = {};
for (const r of all) {
  const res = await fetch(`${BASE}/api/candidates/${r.id}/summary`, { method: "POST" });
  const { summary, error } = await res.json();
  if (error) { console.log(r.name, error); continue; }
  sums[r.name] = summary;
  console.log(`summary  ${r.name.padEnd(18)} fit ${summary.fitScore}`);
}
writeFileSync(new URL("./data/team-summary.json", import.meta.url), JSON.stringify(sums, null, 1));
