import { NextResponse } from "next/server";
import { candidateService, repo, resumeAgent } from "@/server/container";
import { parseId, route } from "@/server/http";
import { ResumeAgent } from "@/server/services/ResumeAgent";

/** Demo only: replays the email a dummy candidate would send, through the real resume agent. */
export const POST = route(async (_req, ctx: RouteContext<"/api/candidates/[id]/simulate-email">) => {
  const c = await candidateService.load(parseId((await ctx.params).id));
  const file = await repo.files.read(ResumeAgent.inboxPath(c.name));
  if (!file) return NextResponse.json({ error: "No demo email queued for this candidate" }, { status: 404 });
  const result = await resumeAgent.handle(
    { from: c.email ?? "", subject: `Resume - ${c.name}`, receivedAt: new Date(),
      attachments: [{ name: `${c.name.replace(/ /g, "_")}_Resume.pdf`, contentType: "application/pdf", data: file.data }] },
    c,
  );
  return NextResponse.json(result, { status: result.ok ? 200 : 422 });
});
