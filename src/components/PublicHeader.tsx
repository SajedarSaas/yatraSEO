import Link from "next/link";
import { Sparkles } from "lucide-react";

export function PublicHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-slate-900">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <span>YatraSEO</span>
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/#workflow"
            className="hidden sm:inline-block text-sm font-medium text-slate-600 hover:text-slate-900 transition"
          >
            Workflow
          </Link>
          <Link
            href="/#pricing"
            className="text-sm font-medium text-slate-600 hover:text-slate-900 transition"
          >
            Pricing
          </Link>
          <Link
            href="/login"
            data-track-cta="header_get_started"
            className="text-sm font-semibold px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition"
          >
            Get Started
          </Link>
        </nav>
      </div>
    </header>
  );
}
