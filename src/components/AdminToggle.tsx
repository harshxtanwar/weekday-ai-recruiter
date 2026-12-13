"use client";

import { usePathname, useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";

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
  const flip = () => {
    setAdmin(!admin);
    // Switch between the caller queue and the team view; elsewhere, stay on the page.
    if (path === "/app" || path === "/app/admin" || path === "/") router.push(admin ? "/app" : "/app/admin");
    else router.refresh();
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
