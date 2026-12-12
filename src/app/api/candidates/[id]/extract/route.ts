import { NextResponse } from "next/server";
import { extractAnswers } from "@/lib/ai";
import { getCandidate, sql } from "@/lib/db";
import { fail, idFrom } from "@/lib/http";
import type { Answers } from "@/lib/ic";

export async function POST(req: Request, ctx: RouteContext<"/api/candidates/[id]/extract">) {
  try {
    const id = idFrom(await ctx.params);
    const { transcript, answers } = (await req.json()) as { transcript: string; answers?: Answers };
    if (!transcript?.trim()) return NextResponse.json({ error: "Transcript is empty." }, { status: 400 });
    const c = await getCandidate(id);
    if (!c) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const next = await extractAnswers(c.job, c.prep, transcript, answers ?? c.answers ?? {});
    await sql()`update candidates set transcript = ${transcript}, answers = ${JSON.stringify(next)}, updated_at = now() where id = ${id}`;
    return NextResponse.json({ answers: next });
  } catch (e) {
    return fail(e);
  }
}
