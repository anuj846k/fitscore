import type { Metadata } from "next";
import { StartForm } from "@/components/flow/start-form";
import { PageHeader } from "@/components/page-header";
import { container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Start - FitScore",
  description: "Choose home or gym, add your age, and your phone camera counts the reps.",
};

export default function StartPage() {
  return (
    <>
      <PageHeader back={{ href: "/", label: "Home page" }} />
      <main className={`${container} pt-6 pb-24`}>
        <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] leading-none font-black tracking-[-0.035em]">Get your FitScore</h1>
        <p className="mt-3 max-w-[60ch] text-lg text-muted">
          Your phone camera counts the reps. Each result is rated against people of your age and sex, then turned into one score out of 100.
        </p>
        <StartForm />
      </main>
    </>
  );
}
