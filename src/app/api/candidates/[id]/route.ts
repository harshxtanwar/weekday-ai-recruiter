import { NextResponse } from "next/server";
import { getCandidate, listEvents, listRecordings, logEvent, sql } from "@/lib/db";
import { fail, idFrom } from "@/lib/http";
import { STATUSES } from "@/lib/ic";

export async function GET(_req: Request, ctx: RouteContext<"/api/candidates/[id]">) {
  try {
    const c = await getCandidate(idFrom(await ctx.params));
    if (!c) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const [events, recordings] = await Promise.all([listEvents(c.id), listRecordings(c.id)]);
    return NextResponse.json({ ...c, events, recordings });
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
    if (body.status !== undefined) {
      const [prev] = (await db`select status from candidates where id = ${id}`) as { status: string }[];
      if (prev && prev.status !== body.status) {
        await db`update candidates set status = ${body.status}, updated_at = now() where id = ${id}`;
        await logEvent(id, "status", `${prev.status} → ${body.status}`);
        // Wrap-up time: seconds from the last hang-up to the status being set.
        const [last] = (await db`select extract(epoch from now() - created_at)::int as s from events
          where candidate_id = ${id} and type = 'call_ended' order by created_at desc limit 1`) as { s: number }[];
        if (last && last.s < 3600) await logEvent(id, "wrapup", String(last.s));
      }
    }
    if (body.answers !== undefined) await db`update candidates set answers = ${JSON.stringify(body.answers)}, updated_at = now() where id = ${id}`;
    if (body.transcript !== undefined) await db`update candidates set transcript = ${body.transcript}, updated_at = now() where id = ${id}`;
    if (body.caller_notes !== undefined) await db`update candidates set caller_notes = ${body.caller_notes}, updated_at = now() where id = ${id}`;
    if (body.resume_shared !== undefined) await db`update candidates set resume_shared = ${body.resume_shared}, updated_at = now() where id = ${id}`;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
