import { NextResponse } from "next/server";
import { CURRENT_CALLER, candidateService } from "@/server/container";
import { route } from "@/server/http";

const MAX_PDF_BYTES = 3 * 1024 * 1024;

export const POST = route(async (req) => {
  const form = await req.formData();
  const s = (k: string) => (form.get(k) as string | null)?.trim() || null;
  const jobId = Number(s("jobId")) || null;
  if (!jobId && !(s("company") && s("role") && s("jd"))) return NextResponse.json({ error: "Pick a job or paste a JD with company and role" }, { status: 400 });
  if (!s("name")) return NextResponse.json({ error: "Candidate name is required" }, { status: 400 });

  let pdf: Buffer | null = null;
  const file = form.get("resumeFile");
  if (file instanceof File && file.size > 0) {
    if (file.type !== "application/pdf") return NextResponse.json({ error: "Resume must be a PDF" }, { status: 400 });
    if (file.size > MAX_PDF_BYTES) return NextResponse.json({ error: "PDF is larger than 3 MB" }, { status: 400 });
    pdf = Buffer.from(await file.arrayBuffer());
  }

  const id = await candidateService.create({
    jobId,
    job: jobId ? undefined : {
      company: s("company")!, role: s("role")!, location: s("location") ?? "", jd: s("jd")!,
      extra_questions: (s("extraQuestions") ?? "").split("\n").map((q) => q.trim()).filter(Boolean),
    },
    caller: CURRENT_CALLER,
    name: s("name")!,
    email: s("email")?.toLowerCase() ?? null,
    phone: s("phone"),
    resumeText: s("resumeText"),
    resumePdf: pdf,
    priorIc: s("priorIc"),
  });
  return NextResponse.json({ id });
});
