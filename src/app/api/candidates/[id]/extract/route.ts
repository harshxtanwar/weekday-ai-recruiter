import { NextResponse } from "next/server";
import type { Answers } from "@/domain/ic";
import { candidateService } from "@/server/container";
import { parseId, route } from "@/server/http";

export const POST = route(async (req, ctx: RouteContext<"/api/candidates/[id]/extract">) => {
  const { transcript, answers } = (await req.json()) as { transcript: string; answers?: Answers };
  if (!transcript?.trim()) return NextResponse.json({ error: "Transcript is empty" }, { status: 400 });
  return NextResponse.json({ answers: await candidateService.extract(parseId((await ctx.params).id), transcript, answers) });
});
