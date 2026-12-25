import { EXERCISES } from "@/lib/pose/exercises";
import { formatSeconds } from "@/lib/pose/exercises/types";
import type { Result, StepId } from "@/lib/score/plans";

export const STEP_NAMES: Record<StepId, string> = {
  pushups: EXERCISES.pushups.name,
  "chair-stands": EXERCISES["chair-stands"].name,
  squats: EXERCISES.squats.name,
  pullups: EXERCISES.pullups.name,
  plank: EXERCISES.plank.name,
  cardio: "Cardio",
};

/** "18 push-ups", "1:12 plank", "12:40 for 1.5 miles". */
export function describe(step: StepId, result: Result): string {
  switch (result.metric) {
    case "plank":
      return `${formatSeconds(result.value * 1000)} held`;
    case "run":
      return `${formatSeconds(result.value * 1000)} for 1.5 miles`;
    case "row":
      return `${formatSeconds(result.value * 1000)} for 500 m`;
    default:
      return `${result.value} ${STEP_NAMES[step].toLowerCase()}`;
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
