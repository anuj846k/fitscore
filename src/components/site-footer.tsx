import { Logo } from "@/components/logo";
import { container } from "@/components/ui";

export function SiteFooter() {
  return (
    <footer className="bg-card py-12">
      <div className={`${container} flex flex-wrap items-end justify-between gap-6`}>
        <div>
          <Logo />
          <p className="mt-3 max-w-[60ch] text-sm text-muted">
            Stop if you feel pain, chest pressure or dizziness. FitScore is not medical advice.
          </p>
        </div>
        <a href="#top" className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4 hover:text-accent">
          Back to the top
        </a>
      </div>
    </footer>
  );
}
