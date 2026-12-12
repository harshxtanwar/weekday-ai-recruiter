// Renders the dummy resumes in seed-data.mjs as real-looking PDFs.
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fs from "node:fs";
import { RESUMES } from "./seed-data.mjs";

const W = 595, H = 842, M = 50;

export async function renderResume(text) {
  const doc = await PDFDocument.create();
  const reg = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let page = doc.addPage([W, H]);
  let y = H - M;
  const lines = text.split("\n");

  const wrap = (s, font, size, width) => {
    const words = s.split(" ");
    const out = [];
    let cur = "";
    for (const w of words) {
      const t = cur ? cur + " " + w : w;
      if (font.widthOfTextAtSize(t, size) > width) { out.push(cur); cur = w; } else cur = t;
    }
    if (cur) out.push(cur);
    return out;
  };
  const draw = (s, { font = reg, size = 10, color = rgb(0.12, 0.12, 0.12), indent = 0, gap = 4 } = {}) => {
    for (const l of wrap(s, font, size, W - 2 * M - indent)) {
      if (y < M + 20) { page = doc.addPage([W, H]); y = H - M; }
      page.drawText(l, { x: M + indent, y, size, font, color });
      y -= size + gap;
    }
  };

  lines.forEach((raw, i) => {
    const line = raw.trimEnd();
    if (i === 0) { draw(line, { font: bold, size: 20, gap: 6 }); return; }
    if (i === 1) { draw(line, { size: 9.5, color: rgb(0.4, 0.4, 0.4), gap: 10 }); return; }
    if (!line) { y -= 6; return; }
    if (/^[A-Z][A-Z &]+$/.test(line)) {
      y -= 4;
      draw(line, { font: bold, size: 11, color: rgb(0.55, 0.36, 0.05), gap: 3 });
      page.drawLine({ start: { x: M, y: y + 5 }, end: { x: W - M, y: y + 5 }, thickness: 0.5, color: rgb(0.85, 0.82, 0.75) });
      y -= 4;
      return;
    }
    if (line.startsWith("- ")) { draw("•  " + line.slice(2), { indent: 8 }); return; }
    draw(line, { font: /\d{4}/.test(line) && !line.startsWith("-") ? bold : reg, size: 10 });
  });
  return Buffer.from(await doc.save());
}

if (import.meta.url === `file://${process.argv[1]}`) {
  fs.mkdirSync(new URL("./resumes/", import.meta.url), { recursive: true });
  for (const [slug, text] of Object.entries(RESUMES)) {
    fs.writeFileSync(new URL(`./resumes/${slug}.pdf`, import.meta.url), await renderResume(text));
    console.log("wrote", slug);
  }
}
