import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getCandidate, listEvents, listRecordings } from "@/lib/db";
import Workspace from "./Workspace";

export default function CandidatePage(props: PageProps<"/app/c/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-8 text-sm text-muted">Loading candidate…</div>}>
      <Loader {...props} />
    </Suspense>
  );
}

async function Loader({ params }: PageProps<"/app/c/[id]">) {
  await connection();
  const { id } = await params;
  const c = await getCandidate(Number(id));
  if (!c) notFound();
  const [events, recordings] = await Promise.all([listEvents(c.id), listRecordings(c.id)]);
  return <Workspace initial={{ ...c, events, recordings }} />;
}
