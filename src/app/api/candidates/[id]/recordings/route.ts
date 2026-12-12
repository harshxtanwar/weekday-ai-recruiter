import { NextResponse } from "next/server";
import { logEvent, sql } from "@/lib/db";
import { saveFile } from "@/lib/files";
import { fail, idFrom } from "@/lib/http";

const MAX_BYTES = 4 * 1024 * 1024; // Vercel request bodies cap at 4.5 MB; ~15 min of 32 kbps Opus

export async function POST(req: Request, ctx: RouteContext<"/api/candidates/[id]/recordings">) {
  try {
    const id = idFrom(await ctx.params);
    const form = await req.formData();
    const file = form.get("audio");
    if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "No audio" }, { status: 400 });
    if (file.size > MAX_BYTES) return NextResponse.json({ error: "Recording too large" }, { status: 400 });
    const duration = Math.round(Number(form.get("durationSec") ?? 0)) || null;
    const source = String(form.get("source") ?? "mic");
    const type = file.type || "audio/webm";
    const ext = type.includes("mp4") || type.includes("m4a") ? "m4a" : "webm";
    const path = `recordings/${id}-${Date.now()}.${ext}`;
    await saveFile(path, Buffer.from(await file.arrayBuffer()), type);
    const [row] = (await sql()`insert into recordings (candidate_id, path, content_type, duration_sec, source)
      values (${id}, ${path}, ${type}, ${duration}, ${source}) returning id`) as { id: number }[];
    await logEvent(id, "recording", `Call recording saved${duration ? ` · ${Math.floor(duration / 60)}m ${duration % 60}s` : ""}`);
    return NextResponse.json({ id: row.id });
  } catch (e) {
    return fail(e);
  }
}
