import { NextResponse } from "next/server";
import { prepScreen } from "@/lib/ai";
import { getCandidate, logEvent, sql } from "@/lib/db";
import { fail, idFrom } from "@/lib/http";

export async function POST(_req: Request, ctx: RouteContext<"/api/candidates/[id]/prep">) {
  try {
    const id = idFrom(await ctx.params);
    const c = await getCandidate(id);
    if (!c) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const prep = await prepScreen(c.job, { text: c.resume_text, path: c.resume_path });
    await sql()`update candidates set prep = ${JSON.stringify(prep)}, updated_at = now() where id = ${id}`;
    await logEvent(id, "prep", "Call prepped: snapshot, probes, opener");
    return NextResponse.json({ prep });
  } catch (e) {
    return fail(e);
  }
}
