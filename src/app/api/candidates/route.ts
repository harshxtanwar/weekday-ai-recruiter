import { NextResponse } from "next/server";
import { logEvent, sql } from "@/lib/db";
import { saveFile } from "@/lib/files";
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

    let pdf: Buffer | null = null;
    const file = form.get("resumeFile");
    if (file instanceof File && file.size > 0) {
      if (file.type !== "application/pdf") return NextResponse.json({ error: "Resume must be a PDF (or paste text)." }, { status: 400 });
      if (file.size > MAX_PDF_BYTES) return NextResponse.json({ error: "PDF is larger than 3 MB." }, { status: 400 });
      pdf = Buffer.from(await file.arrayBuffer());
    }
    const resumeText = s("resumeText");
    const hasResume = !!(pdf || resumeText);

    const [row] = (await sql()`insert into candidates (job_id, name, email, phone, resume_text, resume_shared, resume_source, resume_received_at, prior_ic, status)
      values (${jobId}, ${name}, ${s("email")?.toLowerCase() ?? null}, ${s("phone")}, ${resumeText}, ${hasResume},
              ${hasResume ? "uploaded" : null}, ${hasResume ? new Date().toISOString() : null}, ${s("priorIc")}, 'To be called')
      returning id`) as { id: number }[];
    if (pdf) {
      const path = await saveFile(`resumes/${row.id}-${Date.now()}.pdf`, pdf, "application/pdf");
      await sql()`update candidates set resume_path = ${path} where id = ${row.id}`;
    }
    await logEvent(row.id, "created", hasResume ? "Added to queue with resume" : "Added to queue, resume pending");
    return NextResponse.json({ id: row.id });
  } catch (e) {
    return fail(e);
  }
}
