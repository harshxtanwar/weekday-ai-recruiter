import { NextResponse } from "next/server";
import { logEvent } from "@/lib/db";
import { fail, idFrom } from "@/lib/http";

// Call lifecycle events power the activity timeline and the daily metrics.
export async function POST(req: Request, ctx: RouteContext<"/api/candidates/[id]/call">) {
  try {
    const id = idFrom(await ctx.params);
    const { type, durationSec, demo } = (await req.json()) as { type: "started" | "ended"; durationSec?: number; demo?: boolean };
    if (type === "started") await logEvent(id, "call_started", demo ? "Demo call started" : "Call started");
    else {
      const d = Math.round(durationSec ?? 0);
      await logEvent(id, "call_ended", `Call ended · ${Math.floor(d / 60)}m ${String(d % 60).padStart(2, "0")}s`);
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
