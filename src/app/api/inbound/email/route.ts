import { NextResponse } from "next/server";
import { resumeAgent } from "@/server/container";
import { route } from "@/server/http";
import { ResumeAgent } from "@/server/services/ResumeAgent";

/** Inbound-email webhook (e.g. Postmark). POST /api/inbound/email?secret=INBOUND_SECRET */
export const POST = route(async (req) => {
  const secret = new URL(req.url).searchParams.get("secret");
  if (!process.env.INBOUND_SECRET || secret !== process.env.INBOUND_SECRET) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await resumeAgent.handle(ResumeAgent.parse(await req.json()));
  return NextResponse.json(result, { status: result.ok ? 200 : 422 });
});
