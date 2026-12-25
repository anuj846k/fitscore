import Link from "next/link";
import { Logo } from "@/components/logo";
import { Arrow, container, pillPrimary } from "@/components/ui";

export default function NotFound() {
  return (
    <main className={`${container} flex min-h-svh flex-col justify-center py-24`}>
      <Logo />
      <p className="mt-12 font-display text-[clamp(5rem,16vw,9rem)] leading-none font-black tracking-[-0.04em] text-accent tabular-nums">
        404
      </p>
      <h1 className="mt-4 text-4xl leading-tight font-black tracking-tight">This page is not on the scoreboard.</h1>
      <p className="mt-4 max-w-[48ch] text-lg text-muted">
        The link may be old or have a typo. Everything starts on the home page.
      </p>
      <Link href="/" className={`${pillPrimary} mt-8 self-start`}>
        Go to the home page <Arrow />
      </Link>
    </main>
  );
}
