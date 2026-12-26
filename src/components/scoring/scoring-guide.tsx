"use client";

import Link from "next/link";
import { useState } from "react";
import { toggle } from "@/components/camera/camera-copy";
import { scoreRating, shortResult, STEP_NAMES } from "@/components/flow/steps";
import { SceneDrawing } from "@/components/form-guide/scene-drawing";
import type { SceneId } from "@/components/form-guide/scenes";
import { RatingSteps, ScoreBar } from "@/components/scoring/score-bar";
import { Arrow, pillPrimary } from "@/components/ui";
import { levelsFor, MAX_AGE, MIN_AGE, SOURCES, type Metric, type Sex } from "@/lib/score/levels";
import { fitScore, PLANS, type PlanId, type Result, type StepId } from "@/lib/score/plans";
import { fullScoreResult, rate, resultFor } from "@/lib/score/rate";
import { useSaved } from "@/lib/store";

const metricOf = (step: StepId): Metric => (step === "cardio" ? "run" : step);

const WHAT_COUNTS: Record<StepId, string> = {
  pushups: "As many good reps as you can. No time limit.",
  squats: "Good reps in 60 seconds.",
  highknees: "Knee lifts to hip height in 2 minutes.",
  pullups: "As many good reps as you can. No time limit.",
  cardio: "A 1.5-mile (2.4 km) treadmill run. A faster time gives more points.",
  plank: "Your longest hold in good form.",
};

/** Where each handle starts, in points. They differ, so the average is easy to follow. */
const EXAMPLE_POINTS: Record<StepId, number> = { pushups: 70, squats: 45, highknees: 55, pullups: 30, cardio: 50, plank: 25 };

function sceneOf(step: StepId, sex: Sex): SceneId {
  if (step === "pushups") return sex === "woman" ? "pushups-knees" : "pushups-toes";
  return step === "cardio" ? "treadmill" : step;
}

/** The scoring charts for one round, age and sex, with an example result on each that the visitor can drag. */
export function ScoringGuide() {
  const saved = useSaved();
  const [planId, setPlanId] = useState<PlanId | null>(null);
  const [chosenSex, setSex] = useState<Sex | null>(null);
  const [chosenAge, setAge] = useState<number | null>(null);
  const [tried, setTried] = useState<Partial<Record<StepId, number>>>({});

  const plan = PLANS[planId ?? saved?.plan ?? "home"];
  const sex = chosenSex ?? saved?.profile?.sex ?? "man";
  const age = chosenAge ?? saved?.profile?.age ?? 25;
  const people = sex === "man" ? "men" : "women";

  const rows = plan.scored.map((step) => {
    const metric = metricOf(step);
    const levels = levelsFor(metric, sex, age);
    const value = tried[step] ?? resultFor(EXAMPLE_POINTS[step], levels);
    return { step, metric, levels, value, points: rate(value, levels).points };
  });
  const results = Object.fromEntries(rows.map(({ step, metric, value }): [StepId, Result] => [step, { metric, value, method: "typed" }]));
  const score = fitScore(plan, results, { age, sex }).score ?? 0;

  return (
    <>
      <section className="mt-8 max-w-[720px]" aria-labelledby="points">
        <h2 id="points" className="text-2xl font-black">
          Points and ratings
        </h2>
        <p className="mt-2 mb-5 text-muted">Every exercise uses the same five steps. Each step is 20 points.</p>
        <RatingSteps start="0 points" ends={["20", "40", "60", "80", "100"]} />
      </section>

      <section className="mt-12" aria-labelledby="exercises">
        <h2 id="exercises" className="text-2xl font-black">
          What you need for each step
        </h2>
        <p className="mt-2 max-w-[60ch] text-muted">Pick a round, your sex and your age. Then drag a white handle to see how a result becomes points.</p>

        <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-4">
          <div role="group" aria-label="Round" className="flex gap-2">
            {Object.values(PLANS).map((p) => (
              <button key={p.id} type="button" aria-pressed={plan.id === p.id} onClick={() => setPlanId(p.id)} className={toggle(plan.id === p.id)}>
                {p.name}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Your sex" className="flex gap-2">
            {(["man", "woman"] as const).map((s) => (
              <button key={s} type="button" aria-pressed={sex === s} onClick={() => setSex(s)} className={toggle(sex === s)}>
                {s === "man" ? "Man" : "Woman"}
              </button>
            ))}
          </div>
          <label className="flex min-h-11 grow items-center gap-3 sm:max-w-80">
            <span className="w-16 shrink-0 font-semibold tabular-nums">Age {age}</span>
            <input type="range" min={MIN_AGE} max={MAX_AGE} value={age} onChange={(e) => setAge(Number(e.target.value))} className="h-11 w-full cursor-pointer accent-accent" />
          </label>
        </div>

        <ul className="mt-6 grid gap-4">
          {rows.map(({ step, metric, levels, value }) => (
            <li key={step} className="grid overflow-hidden rounded-[20px] border border-line bg-card md:grid-cols-[280px_minmax(0,1fr)]">
              <SceneDrawing scene={sceneOf(step, sex)} className="flex items-center [&>svg]:h-44 md:[&>svg]:h-52" />
              <div className="p-5 sm:p-6">
                <h3 className="text-xl font-extrabold">{STEP_NAMES[step]}</h3>
                <p className="mt-1 mb-5 text-muted">
                  {WHAT_COUNTS[step]}
                  {step === "pushups" && sex === "woman" && " The women’s chart is for push-ups from the knees."}
                </p>
                <ScoreBar step={step} name={STEP_NAMES[step]} metric={metric} levels={levels} value={value} onChange={(v) => setTried((t) => ({ ...t, [step]: v }))} />
              </div>
            </li>
          ))}
        </ul>

        <div className="on-accent sticky bottom-3 z-10 mt-4 flex flex-wrap items-center justify-between gap-x-6 rounded-[20px] bg-accent px-5 py-2 text-on-accent sm:px-6 sm:py-4" aria-live="polite">
          <p className="text-xs font-semibold tabular-nums sm:text-base">
            ({rows.map((r) => r.points).join(" + ")}) ÷ {rows.length}
          </p>
          <p className="font-display text-xl leading-tight font-black tabular-nums sm:text-3xl">
            FitScore {score} <span className="text-sm font-bold sm:text-lg">{scoreRating(score)}</span>
          </p>
        </div>
      </section>

      <section className="mt-12 grid gap-x-10 gap-y-8 md:grid-cols-2" aria-labelledby="rules">
        <div>
          <h2 id="rules" className="text-2xl font-black">
            Good to know
          </h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
            <li>Every exercise counts the same. Your FitScore is ready when all of them are done.</li>
            <li>More reps give more points inside a step too, not only at the next rating.</li>
            <li>In most charts, 50 points is about average for your age and sex.</li>
            <li>An exercise stops at 100 points, so one strong exercise cannot hide a weak one.</li>
            <li>Only full reps with good form count.</li>
            <li>The charts get easier with age.</li>
          </ul>
        </div>
        <div>
          <h2 className="text-2xl font-black">Where the charts come from</h2>
          <dl className="mt-4 space-y-3 text-muted">
            {rows.map(({ step, metric }) => (
              <div key={step}>
                <dt className="font-semibold text-text">{STEP_NAMES[step]}</dt>
                <dd>
                  {SOURCES[metric].note}{" "}
                  {SOURCES[metric].links.map(({ label, url }, i) => (
                    <span key={url}>
                      {i > 0 && ", "}
                      <a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-text">
                        {label}
                      </a>
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          <Link href={`/start?round=${plan.id}`} className={`${pillPrimary} mt-6 w-full sm:w-auto`}>
            Start the {plan.name.toLowerCase()} round <Arrow />
          </Link>
        </div>
      </section>

      <details className="mt-10 rounded-[20px] border border-line bg-card p-5 sm:p-6">
        <summary className="-my-2.5 cursor-pointer py-2.5 font-semibold">
          See the numbers as a table, for {people} aged {age}
        </summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left tabular-nums">
            <thead className="text-sm text-muted">
              <tr>
                {["Exercise", "Fair", "Good", "Very good", "Excellent", "100 points"].map((h) => (
                  <th key={h} scope="col" className="py-2 pr-4 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ step, metric, levels }) => (
                <tr key={step} className="border-t border-line">
                  <th scope="row" className="py-2.5 pr-4 font-semibold">
                    {STEP_NAMES[step]}
                  </th>
                  {[...[...levels.limits].reverse(), fullScoreResult(levels)].map((v, i) => (
                    <td key={i} className="py-2.5 pr-4">
                      {shortResult(metric, v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
