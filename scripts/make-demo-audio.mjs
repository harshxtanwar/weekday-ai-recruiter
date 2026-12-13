// Generates the demo call audio with macOS text-to-speech (two Indian English voices)
// and a timeline so the transcript can stream in sync with playback.
// Usage: node scripts/make-demo-audio.mjs   (macOS only; output is committed)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const src = fs.readFileSync("src/domain/demo-script.ts", "utf8");
const lines = [...src.matchAll(/^\s*"(.*)",$/gm)].map((m) => m[1].replace(/\\"/g, '"'));
const VOICE = { Recruiter: "Aman", Candidate: "Rishi" };
const RATE = 22050, GAP = 0.45;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "demo-audio-"));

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

const chunks = [], timeline = [];
let t = 0.3;
chunks.push(Buffer.alloc(Math.round(0.3 * RATE) * 2));
lines.forEach((line, n) => {
  const [who, ...rest] = line.split(": ");
  const text = rest.join(": ").replace(/\.\.\./g, ",");
  const out = path.join(tmp, `${n}.wav`);
  execFileSync("say", ["-v", VOICE[who] ?? "Aman", "-r", who === "Candidate" ? "178" : "190", `--data-format=LEI16@${RATE}`, "-o", out, text]);
  const pcm = pcmOf(out);
  timeline.push({ t: Math.round(t * 100) / 100, line });
  chunks.push(pcm, Buffer.alloc(Math.round(GAP * RATE) * 2));
  t += pcm.length / 2 / RATE + GAP;
});

const data = Buffer.concat(chunks);
const header = Buffer.alloc(44);
header.write("RIFF", 0); header.writeUInt32LE(36 + data.length, 4); header.write("WAVE", 8);
header.write("fmt ", 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
header.writeUInt32LE(RATE, 24); header.writeUInt32LE(RATE * 2, 28); header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
header.write("data", 36); header.writeUInt32LE(data.length, 40);
const wav = path.join(tmp, "all.wav");
fs.writeFileSync(wav, Buffer.concat([header, data]));
fs.mkdirSync("public/demo", { recursive: true });
execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "40000", wav, "public/demo/demo-call.m4a"]);
fs.writeFileSync("src/domain/demo-timeline.json", JSON.stringify({ duration: Math.round(t), timeline }, null, 1));
console.log(`demo call: ${lines.length} lines, ${Math.round(t)}s`);
