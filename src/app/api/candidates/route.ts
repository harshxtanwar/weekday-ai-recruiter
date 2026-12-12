import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { fail } from "@/lib/http";

const MAX_PDF_BYTES = 3 * 1024 * 1024; // stays under Vercel's 4.5 MB body limit

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const s = (k: string) => (form.get(k) as string | null)?.trim() || null;

    let jobId = Number(s("jobId"));
    if (!jobId) {
      const company = s("company");
      const role = s("role");
      const jd = s("jd");
      if (!company || !role || !jd) return NextResponse.json({ error: "Pick a job or paste a JD with company and role." }, { status: 400 });
      const extra = (s("extraQuestions") ?? "").split("\n").map((q) => q.trim()).filter(Boolean);
      const [job] = (await sql()`insert into jobs (company, role, location, jd, extra_questions)
        values (${company}, ${role}, ${s("location") ?? ""}, ${jd}, ${JSON.stringify(extra)}) returning id`) as { id: number }[];
      jobId = job.id;
    }

    const name = s("name");
    if (!name) return NextResponse.json({ error: "Candidate name is required." }, { status: 400 });

    let pdfB64: string | null = null;
    const file = form.get("resumeFile");
    if (file instanceof File && file.size > 0) {
      if (file.type !== "application/pdf") return NextResponse.json({ error: "Resume must be a PDF (or paste text)." }, { status: 400 });
      if (file.size > MAX_PDF_BYTES) return NextResponse.json({ error: "PDF is larger than 3 MB." }, { status: 400 });
      pdfB64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    }
    const resumeText = s("resumeText");
    const hasResume = !!(pdfB64 || resumeText);

    const [row] = (await sql()`insert into candidates (job_id, name, phone, resume_text, resume_pdf_b64, resume_shared, prior_ic, status)
      values (${jobId}, ${name}, ${s("phone")}, ${resumeText}, ${pdfB64}, ${hasResume}, ${s("priorIc")}, 'To be called')
      returning id`) as { id: number }[];
    return NextResponse.json({ id: row.id });
  } catch (e) {
    return fail(e);
  }
}
