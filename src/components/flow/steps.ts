import { EXERCISES } from "../../lib/pose/exercises/index.ts";
import { formatSeconds } from "../../lib/pose/exercises/types.ts";
import type { Metric } from "@/lib/score/levels";
import type { Result, StepId } from "@/lib/score/plans";

export const STEP_NAMES: Record<StepId, string> = {
  pushups: EXERCISES.pushups.name,
  squats: EXERCISES.squats.name,
  highknees: EXERCISES.highknees.name,
  pullups: EXERCISES.pullups.name,
  plank: EXERCISES.plank.name,
  cardio: "Cardio",
};

const isTime = (metric: Metric) => metric === "plank" || metric === "run";

/** "18" for reps, "1:12" for a hold or a run. */
export const shortResult = (metric: Metric, value: number) => (isTime(metric) ? formatSeconds(value * 1000) : String(value));

/** What the numbers of an exercise are: "reps" or "min:sec". */
export const unitOf = (metric: Metric) => (isTime(metric) ? "min:sec" : "reps");

/** "18 push-ups", "1:12 plank", "12:40 for 1.5 miles". */
export function describe(step: StepId, result: Result): string {
  switch (result.metric) {
    case "plank":
      return `${formatSeconds(result.value * 1000)} held`;
    case "run":
      return `${formatSeconds(result.value * 1000)} for 1.5 miles`;
    default: {
      const name = STEP_NAMES[step].toLowerCase();
      return `${result.value} ${result.value === 1 ? name.replace(/s$/, "") : name}`;
    }
  }
}

/** Rating band for a FitScore, using the same point bands as each exercise. */
export function scoreRating(score: number): string {
  if (score >= 80) return "Excellent";
  if (score >= 60) return "Very good";
  if (score >= 40) return "Good";
  if (score >= 20) return "Fair";
  return "Needs work";
}
