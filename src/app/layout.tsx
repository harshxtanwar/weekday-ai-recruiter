import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Screenpilot: an AI co-pilot for recruiter phone screens",
  description:
    "Built in a Weekday founder's office work trial: preps every call from the JD and resume, fills the IC template live from the conversation, flags what you forgot, and writes the summary.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${serif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur">
          <nav className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 text-sm">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-ink text-[13px] text-white">S</span>
              Screenpilot
            </Link>
            <div className="hidden items-center gap-5 text-muted sm:flex">
              <Link href="/#insights" className="hover:text-ink">What I saw</Link>
              <Link href="/#how" className="hover:text-ink">How it works</Link>
              <Link href="/#architecture" className="hover:text-ink">Architecture</Link>
              <Link href="/prd" className="hover:text-ink">PRD</Link>
            </div>
            <div className="ml-auto">
              <Link href="/app" className="btn-primary">Open the app</Link>
            </div>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line py-6 text-center text-xs text-muted">
          Built by Harshwardhan Tanwar during the Weekday founder&apos;s office work trial · Dummy data only
        </footer>
      </body>
    </html>
  );
}
