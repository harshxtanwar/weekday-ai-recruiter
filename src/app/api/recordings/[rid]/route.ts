import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { readFile, serve } from "@/lib/files";
import { fail } from "@/lib/http";

export async function GET(req: Request, ctx: RouteContext<"/api/recordings/[rid]">) {
  try {
    const rid = Number((await ctx.params).rid);
    const [r] = (await sql()`select path, content_type from recordings where id = ${rid}`) as { path: string; content_type: string }[];
    if (!r) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const file = await readFile(r.path);
    if (!file) return NextResponse.json({ error: "File missing" }, { status: 404 });
    return serve(file.data, r.content_type, req);
  } catch (e) {
    return fail(e);
  }
}
