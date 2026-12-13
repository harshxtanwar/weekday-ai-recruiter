import { NextResponse } from "next/server";
import { repo } from "@/server/container";
import { parseId, route } from "@/server/http";
import { FileStore } from "@/server/storage/FileStore";

export const GET = route(async (req, ctx: RouteContext<"/api/recordings/[rid]">) => {
  const r = await repo.recordings.get(parseId((await ctx.params).rid));
  const file = r ? await repo.files.read(r.path) : null;
  if (!r || !file) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return FileStore.respond(file.data, r.content_type, req);
});
