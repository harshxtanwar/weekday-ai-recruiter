import { NextResponse } from "next/server";
import { fail } from "@/lib/http";
import { handleResumeEmail, parseInbound } from "@/lib/inbound";

// Inbound-email webhook (e.g. Postmark inbound). Protected by a shared secret in the URL:
// POST /api/inbound/email?secret=INBOUND_SECRET
export async function POST(req: Request) {
  try {
    const secret = new URL(req.url).searchParams.get("secret");
    if (!process.env.INBOUND_SECRET || secret !== process.env.INBOUND_SECRET)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const result = await handleResumeEmail(parseInbound(await req.json()));
    return NextResponse.json(result, { status: result.ok ? 200 : 422 });
  } catch (e) {
    return fail(e);
  }
}
