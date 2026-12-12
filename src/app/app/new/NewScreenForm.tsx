"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function NewScreenForm({ jobs }: { jobs: { id: number; label: string }[] }) {
  const router = useRouter();
  const [jobId, setJobId] = useState<string>(jobs[0] ? String(jobs[0].id) : "new");
  const [resumeMode, setResumeMode] = useState<"pdf" | "text">("pdf");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    if (jobId !== "new") fd.set("jobId", jobId);
    const res = await fetch("/api/candidates", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Something went wrong");
      setBusy(false);
      return;
    }
    router.push(`/app/c/${data.id}?prep=1`);
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-6">
      <section className="card space-y-4 p-5">
        <h2 className="font-semibold">1. Role</h2>
        <select className="input" value={jobId} onChange={(e) => setJobId(e.target.value)}>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>{j.label}</option>
          ))}
          <option value="new">+ Paste a new JD</option>
        </select>
        {jobId === "new" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <input name="company" className="input" placeholder="Company" required />
            <input name="role" className="input" placeholder="Role, e.g. Tech Lead - Backend" required />
            <input name="location" className="input sm:col-span-2" placeholder="Location & work mode" />
            <textarea name="jd" className="input sm:col-span-2" rows={8} placeholder="Paste the job description" required />
            <textarea
              name="extraQuestions"
              className="input sm:col-span-2"
              rows={3}
              placeholder={"Account manager's extra questions, one per line\ne.g. Okay with WFO from HSR, Bangalore?"}
            />
          </div>
        )}
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="font-semibold">2. Candidate</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input name="name" className="input" placeholder="Full name" required />
          <input name="phone" className="input" placeholder="Phone" />
          <input name="email" type="email" className="input sm:col-span-2" placeholder="Email (resume replies are matched on this)" />
        </div>
        <div className="flex gap-2 text-sm">
          <button type="button" onClick={() => setResumeMode("pdf")} className={resumeMode === "pdf" ? "btn-primary py-1" : "btn-ghost py-1"}>
            Upload PDF
          </button>
          <button type="button" onClick={() => setResumeMode("text")} className={resumeMode === "text" ? "btn-primary py-1" : "btn-ghost py-1"}>
            Paste text
          </button>
        </div>
        {resumeMode === "pdf" ? (
          <input name="resumeFile" type="file" accept="application/pdf" className="input file:mr-3 file:rounded-full file:border-0 file:bg-gold-soft file:px-3 file:py-1 file:text-sm" />
        ) : (
          <textarea name="resumeText" className="input" rows={8} placeholder="Paste resume text" />
        )}
        <details className="text-sm">
          <summary className="cursor-pointer text-muted">Previous IC by another recruiter (optional)</summary>
          <textarea
            name="priorIc"
            className="input mt-2"
            rows={5}
            placeholder="Paste an earlier write-up. The summary will flag answers that changed (notice period, CTC, expectations)."
          />
        </details>
      </section>

      {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      <button className="btn-primary w-full py-3" disabled={busy}>
        {busy ? "Adding…" : "Add & prep the call"}
      </button>
    </form>
  );
}
