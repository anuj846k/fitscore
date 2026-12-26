import type { ExerciseId } from "../pose/exercises/index.ts";

/** What the coach can correct. Each coach says it in their own words (see coaches.ts). */
export const CUE_IDS = [
  "go-lower",
  "stand-tall",
  "straight-body",
  "lift-hips",
  "lower-hips",
  "chin-over",
  "straight-arms",
  "hold-ended",
  "time-up",
] as const;

export type CueId = (typeof CUE_IDS)[number];
export type LineId = CueId | `count-${number}` | `hold-${number}`;

/** Reps are called out in fives, and holds every 30 seconds, so the coach does not talk all the time. */
export const COUNT_EVERY = 5;
export const HOLD_EVERY = 30;
export const LAST_COUNT = 100;
export const LAST_HOLD = 300;

export const steps = (every: number, last: number) => Array.from({ length: last / every }, (_, i) => (i + 1) * every);

const CUES_FOR: Record<ExerciseId, CueId[]> = {
  pushups: ["go-lower", "straight-body"],
  squats: ["go-lower", "stand-tall", "time-up"],
  pullups: ["chin-over", "straight-arms"],
  plank: ["lift-hips", "lower-hips", "hold-ended"],
};

/** The lines an exercise can use, in the order they should be loaded. */
export function linesFor(id: ExerciseId): LineId[] {
  const milestones: LineId[] =
    id === "plank" ? steps(HOLD_EVERY, LAST_HOLD).map((n): LineId => `hold-${n}`) : steps(COUNT_EVERY, LAST_COUNT).map((n): LineId => `count-${n}`);
  return [...CUES_FOR[id], ...milestones];
}
