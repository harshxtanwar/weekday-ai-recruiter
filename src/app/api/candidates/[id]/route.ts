import { NextResponse } from "next/server";
import { getCandidate, sql } from "@/lib/db";
import { fail, idFrom } from "@/lib/http";
import { STATUSES } from "@/lib/ic";

export async function GET(_req: Request, ctx: RouteContext<"/api/candidates/[id]">) {
  try {
    const c = await getCandidate(idFrom(await ctx.params));
    if (!c) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const { resume_pdf_b64, ...rest } = c;
    return NextResponse.json({ ...rest, has_pdf: !!resume_pdf_b64 });
  } catch (e) {
    return fail(e);
  }
}

export async function PATCH(req: Request, ctx: RouteContext<"/api/candidates/[id]">) {
  try {
    const id = idFrom(await ctx.params);
    const body = await req.json();
    if (body.status !== undefined && !STATUSES.includes(body.status))
      return NextResponse.json({ error: "Unknown status" }, { status: 400 });
    const db = sql();
    if (body.status !== undefined) await db`update candidates set status = ${body.status}, updated_at = now() where id = ${id}`;
    if (body.answers !== undefined) await db`update candidates set answers = ${JSON.stringify(body.answers)}, updated_at = now() where id = ${id}`;
    if (body.transcript !== undefined) await db`update candidates set transcript = ${body.transcript}, updated_at = now() where id = ${id}`;
    if (body.caller_notes !== undefined) await db`update candidates set caller_notes = ${body.caller_notes}, updated_at = now() where id = ${id}`;
    if (body.resume_shared !== undefined) await db`update candidates set resume_shared = ${body.resume_shared}, updated_at = now() where id = ${id}`;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
