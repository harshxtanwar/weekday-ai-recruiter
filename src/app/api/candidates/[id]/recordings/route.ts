import { NextResponse } from "next/server";
import { candidateService } from "@/server/container";
import { parseId, route } from "@/server/http";

const MAX_BYTES = 4 * 1024 * 1024; // Vercel caps request bodies at 4.5 MB

export const POST = route(async (req, ctx: RouteContext<"/api/candidates/[id]/recordings">) => {
  const form = await req.formData();
  const file = form.get("audio");
  if (!(file instanceof File) || !file.size) return NextResponse.json({ error: "No audio" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Recording too large" }, { status: 400 });
  const rid = await candidateService.saveRecording(
    parseId((await ctx.params).id),
    Buffer.from(await file.arrayBuffer()),
    file.type || "audio/webm",
    Math.round(Number(form.get("durationSec"))) || null,
    String(form.get("source") ?? "mic"),
  );
  return NextResponse.json({ id: rid });
});
