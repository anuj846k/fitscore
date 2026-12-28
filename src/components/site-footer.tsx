import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { STOP_RULE } from "@/lib/safety";
import { container } from "@/components/ui";

const groups = [
  {
    title: "Take the test",
    links: [
      { href: "/start?round=home", label: "Home round" },
      { href: "/start?round=gym", label: "Gym round" },
    ],
  },
  {
    title: "Good to know",
    links: [
      { href: "/scoring", label: "How scoring works" },
      { href: "/disclaimer", label: "Safety and disclaimer" },
      { href: "/privacy", label: "Privacy" },
    ],
  },
];

const link = "inline-flex min-h-11 items-center transition-colors hover:text-text";

export function SiteFooter() {
  return (
    <footer className="bg-card pt-12 pb-6">
      <div className={container}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[minmax(0,1fr)_auto_auto] md:gap-x-20">
          <div className="max-md:col-span-2">
            <Logo />
            <p className="mt-3 max-w-[38ch] text-sm text-muted">{STOP_RULE} FitScore is not medical advice.</p>
          </div>
          {groups.map(({ title, links }) => (
            <nav key={title} aria-label={title} className="text-sm text-muted">
              <h2 className="mb-1 text-base font-extrabold text-text">{title}</h2>
              <ul>
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className={link}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 border-t border-line pt-4 text-sm text-muted">
          <a href="https://www.sarvam.ai" target="_blank" rel="noopener noreferrer" className={`${link} gap-2`}>
            {/* Sarvam's own logo file. Their brand rules do not allow changes to it. */}
            <Image src="/brand/sarvam-logo-white.svg" alt="" width={22} height={22} unoptimized />
            Voice powered by Sarvam AI
          </a>
          <p>
            Made by{" "}
            <a href="https://x.com/anujships" target="_blank" rel="noopener noreferrer" className={`${link} gap-1.5 font-semibold text-text hover:text-accent`}>
              @anujships
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" role="img" aria-label="on X">
                <path d="M18.24 2.25h3.31l-7.23 8.26L22.83 21.75h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z" />
              </svg>
            </a>
          </p>
          <a href="#top" className={link}>
            Back to the top
          </a>
        </div>
      </div>
    </footer>
  );
}
