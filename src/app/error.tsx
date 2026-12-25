"use client";

import Link from "next/link";
import { Logo } from "@/components/logo";
import { container, pillPrimary } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className={`${container} flex min-h-svh flex-col justify-center py-24`}>
      <Logo />
      <h1 className="mt-12 text-4xl leading-tight font-black tracking-tight">Something went wrong on this page.</h1>
      <p className="mt-4 max-w-[48ch] text-lg text-muted">Your saved results are safe on this device. Try again, or go back to the home page.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className={pillPrimary}>
          Try again
        </button>
        <Link href="/" className="inline-flex min-h-12 items-center px-2 font-semibold underline underline-offset-4">
          Home page
        </Link>
      </div>
    </main>
  );
}
