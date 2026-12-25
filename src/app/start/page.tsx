import type { Metadata } from "next";
import { Suspense } from "react";
import { StartForm } from "@/components/flow/start-form";
import { PageHeader } from "@/components/page-header";
import { container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Start - FitScore",
  description: "Choose home or gym, add your age, and your phone camera counts the reps.",
};

export default function StartPage({ searchParams }: PageProps<"/start">) {
  return (
    <>
      <PageHeader back={{ href: "/", label: "Home page" }} />
      <main className={`${container} pt-5 pb-12 sm:pt-10`}>
        <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] leading-none font-black tracking-[-0.035em]">Get your FitScore</h1>
        <p className="mt-3 max-w-[60ch] text-lg text-muted">
          Choose your round. Use your camera to count reps or enter them yourself.
        </p>
        <Suspense fallback={<p>Loading rounds…</p>}>
          <RoundForm searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

async function RoundForm({ searchParams }: Pick<PageProps<"/start">, "searchParams">) {
  const { round } = await searchParams;
  return <StartForm initialPlan={round === "home" || round === "gym" ? round : undefined} />;
}
