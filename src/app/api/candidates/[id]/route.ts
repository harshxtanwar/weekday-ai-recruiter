import { NextResponse } from "next/server";
import { candidateService, repo } from "@/server/container";
import { parseId, route } from "@/server/http";

export const GET = route(async (_req, ctx: RouteContext<"/api/candidates/[id]">) =>
  NextResponse.json(await candidateService.detail(parseId((await ctx.params).id))),
);

export const PATCH = route(async (req, ctx: RouteContext<"/api/candidates/[id]">) => {
  const id = parseId((await ctx.params).id);
  const body = await req.json();
  if (body.status !== undefined) await candidateService.setStatus(id, body.status);
  if (body.answers !== undefined) await repo.candidates.setAnswers(id, body.answers);
  if (body.transcript !== undefined) await repo.candidates.setTranscript(id, body.transcript);
  if (body.caller_notes !== undefined) await repo.candidates.setNotes(id, body.caller_notes);
  return NextResponse.json({ ok: true });
});
