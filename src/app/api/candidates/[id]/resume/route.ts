import { NextResponse } from "next/server";
import { getCandidate } from "@/lib/db";
import { readFile, serve } from "@/lib/files";
import { fail, idFrom } from "@/lib/http";

export async function GET(req: Request, ctx: RouteContext<"/api/candidates/[id]/resume">) {
  try {
    const c = await getCandidate(idFrom(await ctx.params));
    if (!c?.resume_path) return NextResponse.json({ error: "No resume on file" }, { status: 404 });
    const file = await readFile(c.resume_path);
    if (!file) return NextResponse.json({ error: "Resume file missing" }, { status: 404 });
    return serve(file.data, "application/pdf", req);
  } catch (e) {
    return fail(e);
  }
}
