// Voices every seeded call transcript (macOS text-to-speech) so each past call has a playable recording.
// The real work-trial audio is not used (privacy); these are re-voiced from the de-identified transcripts.
// Usage: node --env-file=.env.local scripts/make-call-audio.mjs   (macOS; output is committed)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
const RATE = 22050, GAP = 0.4;
const FEMALE = /^(Ritika|Moumita|Swathi|Shalini|Sohini|Nisha|Sneha|Meera|Sana|Priya|Ananya|Kavya|Pooja|Divya|Anjali|Neha|Isha)/;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "call-audio-"));
const outDir = new URL("./audio/", import.meta.url);
fs.mkdirSync(outDir, { recursive: true });

function pcmOf(file) {
  const b = fs.readFileSync(file);
  let i = 12;
  while (i < b.length) {
    const id = b.toString("ascii", i, i + 4), size = b.readUInt32LE(i + 4);
    if (id === "data") return b.subarray(i + 8, i + 8 + size);
    i += 8 + size + (size % 2);
  }
  throw new Error("no data chunk");
}

const rows = await sql`select name, caller, transcript from candidates where transcript is not null and name <> 'Arjun Rathore' order by id`;
const DUR_FILE = new URL("./data/call-audio.json", import.meta.url);
const durations = fs.existsSync(DUR_FILE) ? JSON.parse(fs.readFileSync(DUR_FILE, "utf8")) : {};
/** `say` occasionally hangs on a line: time out and retry once. */
function speak(args) {
  for (let i = 0; i < 2; i++) {
    try { return execFileSync("say", args, { timeout: 30000 }); } catch (e) { if (i) throw e; }
  }
}
for (const r of rows) {
  const slugOf = (n) => n.toLowerCase().replace(/[^a-z]+/g, "-");
  const existing = new URL(`${slugOf(r.name)}.m4a`, outDir);
  if (fs.existsSync(existing)) { // already voiced: keep it, read its length if missing
    if (!durations[r.name]) {
      const info = execFileSync("afinfo", [existing.pathname]).toString();
      durations[r.name] = Math.round(Number(/estimated duration: ([\d.]+)/.exec(info)?.[1] ?? 0));
      fs.writeFileSync(DUR_FILE, JSON.stringify(durations, null, 1));
    }
    continue;
  }
  const recruiterVoice = FEMALE.test(r.caller) ? "Tara" : "Aman";
  const candidateVoice = FEMALE.test(r.name) ? "Tara" : "Rishi";
  const chunks = [Buffer.alloc(Math.round(0.3 * RATE) * 2)];
  let t = 0.3, n = 0;
  for (const raw of r.transcript.split("\n")) {
    const m = /^(Recruiter|Candidate):\s*(.+)$/.exec(raw.trim());
    if (!m) continue;
    const who = m[1], text = m[2].replace(/\.\.\./g, ",").replace(/[—–]/g, ",");
    const out = path.join(tmp, `${n++}.wav`);
    const voice = who === "Recruiter" ? recruiterVoice : candidateVoice;
    const rate = who === "Recruiter" ? "195" : recruiterVoice === candidateVoice ? "165" : "180";
    speak(["-v", voice, "-r", rate, `--data-format=LEI16@${RATE}`, "-o", out, text]);
    const pcm = pcmOf(out);
    chunks.push(pcm, Buffer.alloc(Math.round(GAP * RATE) * 2));
    t += pcm.length / 2 / RATE + GAP;
  }
  const data = Buffer.concat(chunks);
  const header = Buffer.alloc(44);
  header.write("RIFF", 0); header.writeUInt32LE(36 + data.length, 4); header.write("WAVE", 8);
  header.write("fmt ", 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(RATE, 24); header.writeUInt32LE(RATE * 2, 28); header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
  header.write("data", 36); header.writeUInt32LE(data.length, 40);
  const wav = path.join(tmp, "all.wav");
  fs.writeFileSync(wav, Buffer.concat([header, data]));
  const slug = r.name.toLowerCase().replace(/[^a-z]+/g, "-");
  execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "32000", wav, new URL(`${slug}.m4a`, outDir).pathname]);
  durations[r.name] = Math.round(t);
  fs.writeFileSync(DUR_FILE, JSON.stringify(durations, null, 1)); // saved after each call, so a stop loses nothing
  console.log(`${r.name.padEnd(22)} ${n} lines, ${Math.round(t)}s`);
}
