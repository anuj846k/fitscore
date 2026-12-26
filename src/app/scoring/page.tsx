import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { ScoringGuide } from "@/components/scoring/scoring-guide";
import { container } from "@/components/ui";

export const metadata: Metadata = {
  title: "How scoring works - FitScore",
  description: "See what each exercise is worth for your age, and how your results become a FitScore out of 100.",
};

export default function ScoringPage() {
  return (
    <>
      <PageHeader back={{ href: "/", label: "Home page" }} />
      <main className={`${container} pt-5 pb-16 sm:pt-10`}>
        <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] leading-none font-black tracking-[-0.035em]">How scoring works</h1>
        <p className="mt-3 max-w-[60ch] text-lg text-muted">
          Each exercise gives you 0 to 100 points for your age and sex. Your FitScore is the average.
        </p>
        <ScoringGuide />
      </main>
    </>
  );
}
