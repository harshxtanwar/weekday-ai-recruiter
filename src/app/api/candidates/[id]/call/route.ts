import { NextResponse } from "next/server";
import { candidateService } from "@/server/container";
import { parseId, route } from "@/server/http";

export const POST = route(async (req, ctx: RouteContext<"/api/candidates/[id]/call">) => {
  const id = parseId((await ctx.params).id);
  const { type, durationSec, demo } = (await req.json()) as { type: "started" | "ended"; durationSec?: number; demo?: boolean };
  if (type === "started") await candidateService.callStarted(id, demo);
  else await candidateService.callEnded(id, durationSec ?? 0);
  return NextResponse.json({ ok: true });
});
