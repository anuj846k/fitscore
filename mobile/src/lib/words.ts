import { unitOf } from "@/components/flow/steps";
import { EXERCISES } from "@/lib/pose/exercises";
import { formatSeconds } from "@/lib/pose/exercises/types";
import type { DailyExercise, Reason } from "./daily";

export const isHold = (exercise: DailyExercise) => EXERCISES[exercise].unit === "seconds";

/** "19", or "0:50" for a hold. */
export const amount = (exercise: DailyExercise, value: number) => (isHold(exercise) ? formatSeconds(value * 1000) : String(value));

/** "19 squats", "1 squat", "50-second plank". */
export function challengeName(exercise: DailyExercise, value: number): string {
  const name = EXERCISES[exercise].name.toLowerCase();
  if (isHold(exercise)) return value < 60 ? `${value}-second ${name}` : `${amount(exercise, value)} ${name}`;
  return `${value} ${value === 1 ? name.replace(/s$/, "") : name}`;
}

export const REASONS: Record<Reason, string> = {
  first: "An easy start for your age.",
  test: "Half of what you did in your test.",
  up: "One step up from last time.",
  same: "The same as last time.",
};

/** What people read after the challenge. */
export function afterwards(exercise: DailyExercise, value: number, target: number): string {
  const more = value - target;
  if (more < 0) return "It counts. The next target fits what you did today.";
  if (more === 0) return "Exactly on target.";
  return isHold(exercise) ? `${more} ${more === 1 ? "second" : "seconds"} longer than the target.` : `${more} more than the target.`;
}

export { unitOf };
