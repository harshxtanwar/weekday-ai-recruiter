import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Candidate not found</h1>
      <p className="mt-2 text-sm text-muted">It may have been removed when the demo data was reset.</p>
      <Link href="/app" className="btn-primary mt-6">Back to the queue</Link>
    </div>
  );
}
