import { NextResponse } from "next/server";
import { candidateService } from "@/server/container";
import { parseId, route } from "@/server/http";

/** Admin QA: checks the written IC answers against the call transcript. */
export const POST = route(async (_req, ctx: RouteContext<"/api/candidates/[id]/audit">) =>
  NextResponse.json({ audit: await candidateService.audit(parseId((await ctx.params).id)) }),
);
