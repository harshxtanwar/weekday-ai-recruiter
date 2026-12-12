import { NextResponse } from "next/server";
import { summarize } from "@/lib/ai";
import { getCandidate, sql } from "@/lib/db";
import { fail, idFrom } from "@/lib/http";

export async function POST(_req: Request, ctx: RouteContext<"/api/candidates/[id]/summary">) {
  try {
    const id = idFrom(await ctx.params);
    const c = await getCandidate(id);
    if (!c) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const summary = await summarize(
      c.job,
      { text: c.resume_text, pdfB64: c.resume_pdf_b64 },
      c.prep,
      c.answers ?? {},
      c.transcript ?? "",
      c.resume_shared,
      c.prior_ic,
    );
    await sql()`update candidates set summary = ${JSON.stringify(summary)}, updated_at = now() where id = ${id}`;
    return NextResponse.json({ summary });
  } catch (e) {
    return fail(e);
  }
}
