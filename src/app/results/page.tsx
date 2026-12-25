import type { Metadata } from "next";
import { ResultsView } from "@/components/flow/results-view";
import { PageHeader } from "@/components/page-header";
import { container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Your FitScore",
  description: "Your FitScore out of 100, with a rating for each exercise.",
  robots: { index: false },
};

export default function ResultsPage() {
  return (
    <>
      <PageHeader back={{ href: "/", label: "Home page" }} />
      <main className={`${container} pt-6 pb-24`}>
        <ResultsView />
      </main>
    </>
  );
}
