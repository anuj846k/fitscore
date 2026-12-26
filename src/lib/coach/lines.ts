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
  "knees-up",
  "hold-ended",
  "time-up",
] as const;

export type CueId = (typeof CUE_IDS)[number];
export type LineId = CueId | `count-${number}` | `hold-${number}`;

/** Spoken milestones for each coach and for timed holds. */
export const COUNT_EVERY = 5;
export const USTAD_COUNT_EVERY = 3;
export const HOLD_EVERY = 30;
export const LAST_COUNT = 100;
export const LAST_HOLD = 300;

/** High knees go quickly, so the coach calls fewer of them. The other exercises follow the coach. */
const FAST_COUNTS: Partial<Record<ExerciseId, { every: number; last: number }>> = { highknees: { every: 25, last: 300 } };
export const countsFor = (id: ExerciseId, coachEvery = COUNT_EVERY) => FAST_COUNTS[id] ?? { every: coachEvery, last: LAST_COUNT };

export const steps = (every: number, last: number) => Array.from({ length: Math.floor(last / every) }, (_, i) => (i + 1) * every);

const CUES_FOR: Record<ExerciseId, CueId[]> = {
  pushups: ["go-lower", "straight-body"],
  squats: ["go-lower", "stand-tall", "time-up"],
  highknees: ["knees-up", "time-up"],
  pullups: ["chin-over", "straight-arms"],
  plank: ["lift-hips", "lower-hips", "hold-ended"],
};

/** The lines an exercise can use, in the order they should be loaded. */
export function linesFor(id: ExerciseId, countEvery = COUNT_EVERY): LineId[] {
  const counts = countsFor(id, countEvery);
  const milestones: LineId[] =
    id === "plank" ? steps(HOLD_EVERY, LAST_HOLD).map((n): LineId => `hold-${n}`) : steps(counts.every, counts.last).map((n): LineId => `count-${n}`);
  return countEvery === USTAD_COUNT_EVERY
    ? [...milestones.slice(0, 1), ...CUES_FOR[id], ...milestones.slice(1)]
    : [...CUES_FOR[id], ...milestones];
}
