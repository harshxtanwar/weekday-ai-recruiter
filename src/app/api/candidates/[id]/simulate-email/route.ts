import { NextResponse } from "next/server";
import { getCandidate } from "@/lib/db";
import { readFile } from "@/lib/files";
import { fail, idFrom } from "@/lib/http";
import { handleResumeEmail } from "@/lib/inbound";

// Demo only: replays the email a dummy candidate would send, through the same resume agent the webhook uses.
export async function POST(_req: Request, ctx: RouteContext<"/api/candidates/[id]/simulate-email">) {
  try {
    const id = idFrom(await ctx.params);
    const c = await getCandidate(id);
    if (!c) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const slug = c.name.toLowerCase().replace(/[^a-z]+/g, "-");
    const file = await readFile(`inbox/${slug}.pdf`);
    if (!file) return NextResponse.json({ error: "No demo email queued for this candidate." }, { status: 404 });
    const result = await handleResumeEmail(
      {
        from: c.email ?? "candidate@example.com",
        subject: `Resume - ${c.name}`,
        text: "Hi, attaching my updated resume as discussed. Thanks!",
        attachments: [{ name: `${c.name.replace(/ /g, "_")}_Resume.pdf`, contentType: "application/pdf", data: file.data }],
        receivedAt: new Date(),
      },
      id,
    );
    return NextResponse.json(result, { status: result.ok ? 200 : 422 });
  } catch (e) {
    return fail(e);
  }
}
