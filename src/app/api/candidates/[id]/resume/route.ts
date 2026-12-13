import { NextResponse } from "next/server";
import { candidateService, repo } from "@/server/container";
import { parseId, route } from "@/server/http";
import { FileStore } from "@/server/storage/FileStore";

export const GET = route(async (req, ctx: RouteContext<"/api/candidates/[id]/resume">) => {
  const c = await candidateService.load(parseId((await ctx.params).id));
  const file = c.resume_path ? await repo.files.read(c.resume_path) : null;
  if (!file) return NextResponse.json({ error: "No resume on file" }, { status: 404 });
  return FileStore.respond(file.data, "application/pdf", req);
});
