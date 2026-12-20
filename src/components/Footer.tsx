import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white/80 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/75">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Logo href="/" size="sm" />
            <p className="mt-2.5 max-w-md text-xs text-slate-500">
              We don&apos;t just do projects... We turn your ideas into reality!
              Transparent INR pricing, fast delivery, and direct admin chat.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-sm font-medium text-slate-600">
            <Link href="/#how-it-works" className="hover:text-brand-600">
              How It Works
            </Link>
            <Link href="/#pricing" className="hover:text-brand-600">
              Pricing
            </Link>
            <Link href="/register" className="hover:text-brand-600">
              Submit Request
            </Link>
            <Link href="/login" className="hover:text-brand-600">
              Login
            </Link>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} YOUR PE&apos;s — Project Executors. All rights reserved.</p>
          <p className="font-medium text-slate-500">
            Your Idea + Our Execution = Your Perfect Project
          </p>
        </div>
      </div>
    </footer>
  );
}
