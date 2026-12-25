import type { ExerciseId } from "../pose/exercises/index.ts";

/** Short corrections. Someone in the middle of a rep can only follow a few words. */
const CUES = {
  "go-lower": "Go a little lower.",
  "stand-tall": "Stand all the way up.",
  "straight-body": "Keep your body in a straight line.",
  "lift-hips": "Lift your hips.",
  "lower-hips": "Lower your hips.",
  "chin-over": "Get your chin over the bar.",
  "straight-arms": "Straighten your arms at the bottom.",
  "hold-ended": "Good hold. Rest, or try again.",
  "time-up": "Time is up. Well done.",
} as const;

export type CueId = keyof typeof CUES;
export type LineId = CueId | `count-${number}` | `hold-${number}`;

/** Reps are called out in fives, and holds every 30 seconds, so the coach does not talk all the time. */
export const COUNT_EVERY = 5;
export const HOLD_EVERY = 30;
const LAST_COUNT = 100;
const LAST_HOLD = 300;

const steps = (every: number, last: number) => Array.from({ length: last / every }, (_, i) => (i + 1) * every);

function duration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes === 0) return `${seconds} seconds.`;
  const whole = `${minutes} minute${minutes === 1 ? "" : "s"}`;
  return seconds % 60 === 0 ? `${whole}.` : `${whole} ${seconds % 60}.`;
}

/** Everything the coach can say. The voice route only accepts these, so nobody can use it for other text. */
const LINES = new Map<string, string>([
  ...Object.entries(CUES),
  ...steps(COUNT_EVERY, LAST_COUNT).map((n): [string, string] => [`count-${n}`, `${n}!`]),
  ...steps(HOLD_EVERY, LAST_HOLD).map((n): [string, string] => [`hold-${n}`, duration(n)]),
]);

export const lineText = (id: string): string | undefined => LINES.get(id);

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
