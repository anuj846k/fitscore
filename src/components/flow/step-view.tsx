"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { ExerciseCamera } from "@/components/camera/exercise-camera";
import { CardioForm } from "@/components/flow/cardio-form";
import { SavePanel } from "@/components/flow/save-panel";
import { STEP_NAMES } from "@/components/flow/steps";
import { StopNote } from "@/components/safety";
import { pillPrimary } from "@/components/ui";
import { EXERCISES } from "@/lib/pose/exercises";
import { PLANS, type Result, type Snapshot, type StepId } from "@/lib/score/plans";
import { saveResult, useSaved } from "@/lib/store";

export function StepView({ step }: { step: StepId }) {
  const router = useRouter();
  const saved = useSaved();
  const [live, setLive] = useState(0);
  const onScore = useCallback((n: number) => setLive(n), []);
  const snapshot = useRef<Snapshot | null>(null);
  const onSnapshot = useCallback((s: Snapshot) => {
    snapshot.current = s;
  }, []);

  if (saved === null) return <p className="text-muted">Loading…</p>;

  if (!saved.plan || !saved.profile) {
    return (
      <Notice title="Start with your age first" text="Your results are rated by age and sex, so we need those before the exercises.">
        <Link href="/start" className={pillPrimary}>
          Start
        </Link>
      </Notice>
    );
  }

  const plan = PLANS[saved.plan];
  const index = plan.steps.indexOf(step);
  if (index < 0) {
    return (
      <Notice title={`${STEP_NAMES[step]} is not in the ${plan.name.toLowerCase()} round`} text="You can switch between home and gym on the start page.">
        <Link href={`/start/${plan.steps[0]}`} className={pillPrimary}>
          Go to {STEP_NAMES[plan.steps[0]].toLowerCase()}
        </Link>
      </Notice>
    );
  }

  const nextStep = plan.steps[index + 1];
  const nextHref = nextStep ? `/start/${nextStep}` : "/results";
  const last = !nextStep;
  const finish = (result: Result | null) => {
    if (result) saveResult(step, result);
    router.push(nextHref);
  };
  const earlier = saved.results[step];

  return (
    <>
      <div className="mb-4 sm:mb-6">
        <p className="text-sm font-semibold text-muted">
          {plan.name}, step {index + 1} of {plan.steps.length}
        </p>
        <div className="mt-2 flex gap-1" aria-hidden="true">
          {plan.steps.map((s, i) => (
            <span key={s} className={`h-1.5 flex-1 rounded-full ${i <= index ? "bg-accent" : "bg-raised"}`} />
          ))}
        </div>
        <h1 className="mt-3 text-[clamp(2rem,5vw,3.25rem)] leading-none font-black tracking-[-0.035em]">
          {STEP_NAMES[step]}
        </h1>
        <p className="mt-3 max-w-[60ch] text-muted sm:text-lg">
          {step === "cardio"
            ? "A 1.5-mile treadmill run, as fast as you can. Heart and lung fitness."
            : `${EXERCISES[step].summary} The video stays on your phone.`}
        </p>
        {earlier && <p className="mt-2 text-sm text-muted">You saved a result here before. Saving again replaces it.</p>}
      </div>

      {step === "cardio" ? (
        <CardioForm last={last} onSave={finish} />
      ) : (
        <ExerciseCamera
          key={step}
          id={step}
          onScore={onScore}
          onSnapshot={onSnapshot}
          actions={
            <SavePanel
              step={step}
              live={live}
              unit={EXERCISES[step].unit}
              last={last}
              onSave={(value, method) =>
                finish({ metric: step, value, method, ...(method === "camera" && snapshot.current ? { snapshot: snapshot.current } : {}) })
              }
            />
          }
        />
      )}
      <StopNote />
    </>
  );
}

function Notice({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="max-w-[560px] rounded-[20px] border border-line bg-card p-6">
      <h1 className="text-2xl font-black">{title}</h1>
      <p className="mt-2 mb-5 text-muted">{text}</p>
      {children}
    </div>
  );
}
