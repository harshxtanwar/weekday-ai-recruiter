import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CURRENT_CALLER, candidateService } from "@/server/container";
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
  const c = await candidateService.detail(id).catch((e) => {
    if (e instanceof NotFoundError) notFound();
    throw e;
  });
  return <Workspace initial={c} caller={CURRENT_CALLER} />;
}
