import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StepView } from "@/components/flow/step-view";
import { STEP_NAMES } from "@/components/flow/steps";
import { PageHeader } from "@/components/page-header";
import { container } from "@/components/ui";
import type { StepId } from "@/lib/score/plans";

const STEPS = Object.keys(STEP_NAMES) as StepId[];
const isStep = (s: string): s is StepId => (STEPS as string[]).includes(s);

export function generateStaticParams() {
  return STEPS.map((step) => ({ step }));
}

export async function generateMetadata({ params }: PageProps<"/start/[step]">): Promise<Metadata> {
  const { step } = await params;
  return isStep(step) ? { title: `${STEP_NAMES[step]} - FitScore` } : {};
}

export default async function StepPage({ params }: PageProps<"/start/[step]">) {
  const { step } = await params;
  if (!isStep(step)) notFound();
  return (
    <>
      <PageHeader back={{ href: "/start", label: "Start page" }} />
      <main className={`${container} pt-2 pb-24 sm:pt-6`}>
        <StepView step={step} />
      </main>
    </>
  );
}
