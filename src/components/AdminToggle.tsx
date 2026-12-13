"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

// Demo has no login: admin mode is a cookie the header toggle flips.
const KEY = "sp_admin";
const listeners = new Set<() => void>();
const read = () => typeof document !== "undefined" && document.cookie.split("; ").includes(`${KEY}=1`);
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function setAdmin(on: boolean) {
  if (read() === on) return;
  document.cookie = `${KEY}=${on ? 1 : 0}; path=/; max-age=31536000`;
  listeners.forEach((l) => l());
}

export function useAdmin(): boolean {
  return useSyncExternalStore(subscribe, read, () => false);
}

export function AdminToggle() {
  const admin = useAdmin();
  const router = useRouter();
  const path = usePathname();
  // Only inside the app; the homepage, PRD and design doc have no admin mode.
  if (!path.startsWith("/app")) return null;
  const flip = () => {
    const next = !admin;
    setAdmin(next);
    // On a candidate page the toggle only shows or hides the QA panel; everywhere else it switches views.
    if (path.startsWith("/app/c/")) router.refresh();
    else router.push(next ? "/app/admin" : "/app");
  };
  return (
    <button onClick={flip} className="flex items-center gap-2 text-sm text-muted hover:text-ink" aria-pressed={admin}>
      <span className={`relative h-5 w-9 rounded-full transition ${admin ? "bg-gold" : "bg-neutral-200"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${admin ? "left-[18px]" : "left-0.5"}`} />
      </span>
      Admin
    </button>
  );
}

/** Header "Open app": lands on the view that matches the toggle. */
export function OpenAppLink() {
  const admin = useAdmin();
  return <Link href={admin ? "/app/admin" : "/app"} className="btn-primary py-1.5">Open app</Link>;
}

/** The page decides the mode: the admin view turns it on, the caller queue turns it off. */
export function SyncAdmin({ on }: { on: boolean }) {
  useEffect(() => setAdmin(on), [on]);
  return null;
}
