import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { candidateService, repo } from "@/server/container";
import { ResumeAgent } from "@/server/services/ResumeAgent";
import { NotFoundError } from "@/server/services/CandidateService";
import Workspace from "./Workspace";

export default function CandidatePage(props: PageProps<"/app/c/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted">Loading…</div>}>
      <Loader {...props} />
    </Suspense>
  );
}

async function Loader({ params }: PageProps<"/app/c/[id]">) {
  await connection();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const c = await candidateService.detail(id).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  // Demo only: a candidate whose resume email is queued in the demo inbox can "send" it.
  const demoEmail = !c.resume_path && !!(await repo.files.read(ResumeAgent.inboxPath(c.name)).catch(() => null));
  return <Workspace initial={{ ...c, demoEmail }} caller={c.caller} />;
}
