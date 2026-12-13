import { connection } from "next/server";
import { Suspense } from "react";
import { repo } from "@/server/container";
import NewScreenForm from "./NewScreenForm";

export default function NewScreenPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <p className="label">New screen</p>
      <h1 className="font-semibold tracking-[-0.03em] text-4xl">Add a candidate to the queue</h1>
      <p className="mt-1 text-sm text-muted">
        Give it a JD and a resume. Screenpilot reads both and preps the call: gap question, role questions, opener.
      </p>
      <Suspense fallback={<div className="mt-8 text-sm text-muted">Loading…</div>}>
        <Form />
      </Suspense>
    </div>
  );
}

async function Form() {
  await connection();
  const jobs = await repo.jobs.list();
  return <NewScreenForm jobs={jobs.map((j) => ({ id: j.id, label: `${j.company} - ${j.role}` }))} />;
}
