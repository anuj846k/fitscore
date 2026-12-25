import Link from "next/link";
import { Logo } from "@/components/logo";
import { container } from "@/components/ui";

export function PageHeader({ back }: { back: { href: string; label: string } }) {
  return (
    <header className="border-b border-line py-2 sm:py-4">
      <div className={`${container} flex items-center justify-between gap-4`}>
        <Link href="/" aria-label="FitScore home" className="inline-flex min-h-11 items-center rounded-md">
          <Logo />
        </Link>
        <Link href={back.href} className="inline-flex min-h-11 items-center text-sm text-muted hover:text-text">
          {back.label}
        </Link>
      </div>
    </header>
  );
}
