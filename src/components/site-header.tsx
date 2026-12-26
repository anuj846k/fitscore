import Link from "next/link";
import { Logo } from "@/components/logo";
import { container } from "@/components/ui";

const links = [
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#free", label: "Pick a day" },
  { href: "/scoring", label: "Scoring" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-line py-2 sm:py-4">
      <div className={`${container} flex items-center justify-between gap-2`}>
        <a href="#top" aria-label="FitScore home" className="inline-flex min-h-11 items-center rounded-md">
          <Logo />
        </a>
        <nav aria-label="Main" className="flex items-center gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hidden min-h-11 items-center rounded-full px-3 text-sm text-muted transition-colors hover:text-text md:inline-flex first:inline-flex"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/start"
            className="hidden md:inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 text-sm font-semibold transition-colors hover:border-muted"
          >
            Get my FitScore
          </Link>
        </nav>
      </div>
    </header>
  );
}
