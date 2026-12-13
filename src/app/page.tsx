import Link from "next/link";

export default function Home() {
  return (
    <section className="relative flex min-h-[calc(100vh-11rem)] items-center overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-3xl px-6 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs text-muted shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Built for Weekday&apos;s phone screening team
        </span>
        <h1 className="mt-6 text-5xl font-semibold leading-[1.05] tracking-[-0.04em] sm:text-6xl">
          AI co-pilot for{" "}
          <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">recruiter phone screens</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
          Every screen costs a caller 5 minutes of prep and typing. Screenpilot does that part, so the caller only talks.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/app" className="btn-primary px-6 py-3 text-base">Try the demo</Link>
          <Link href="/doc" className="btn-ghost px-6 py-3 text-base">How it&apos;s built</Link>
        </div>
      </div>
    </section>
  );
}
