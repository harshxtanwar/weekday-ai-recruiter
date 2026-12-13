import { NextResponse } from "next/server";
import { candidateService } from "@/server/container";
import { parseId, route } from "@/server/http";

export const POST = route(async (_req, ctx: RouteContext<"/api/candidates/[id]/summary">) =>
  NextResponse.json({ summary: await candidateService.summarize(parseId((await ctx.params).id)) }),
);
