import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { AdminToggle, OpenAppLink } from "@/components/AdminToggle";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Screenpilot: AI co-pilot for recruiter phone screens",
  description: "Preps every call from the JD and resume, fills the IC sheet live, flags what you missed, and writes the summary.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="sticky top-0 z-30 print:hidden border-b border-line/80 bg-white/80 backdrop-blur-md">
          <nav className="mx-auto flex h-14 max-w-[1400px] items-center gap-4 px-4 text-sm sm:gap-8 sm:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
              <span className="grid h-6 w-6 place-items-center rounded-md bg-gradient-to-br from-indigo-500 to-violet-600 text-[12px] font-bold text-white">S</span>
              Screenpilot
            </Link>
            <div className="flex items-center gap-6 text-muted">
              <Link href="/prd" className="hover:text-ink">PRD</Link>
              <Link href="/doc" className="hover:text-ink">Design doc</Link>
            </div>
            <div className="ml-auto flex items-center gap-3 sm:gap-5">
              <Suspense fallback={<span className="w-20" />}>
                <AdminToggle />
              </Suspense>
              <OpenAppLink />
            </div>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line py-8 print:hidden text-center text-xs text-muted">
          Built by Harshwardhan Tanwar · Weekday founder&apos;s office work trial · Real calls, names and contacts changed
        </footer>
      </body>
    </html>
  );
}
