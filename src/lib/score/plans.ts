import { levelsFor, MAX_AGE, MIN_AGE, type Metric, type Sex } from "./levels.ts";
import { rate, type Rated } from "./rate.ts";

export type PlanId = "home" | "gym";
export type StepId = "pushups" | "squats" | "highknees" | "pullups" | "cardio" | "plank";

export type Plan = {
  id: PlanId;
  name: string;
  minutes: string;
  needs: string;
  /** In the order they are done. Every step counts towards the score. */
  steps: StepId[];
  scored: StepId[];
};

export const PLANS: Record<PlanId, Plan> = {
  home: {
    id: "home",
    name: "Home",
    minutes: "About 9 minutes",
    needs: "Only your phone and some floor space.",
    steps: ["pushups", "squats", "highknees", "plank"],
    scored: ["pushups", "squats", "highknees", "plank"],
  },
  gym: {
    id: "gym",
    name: "Gym",
    minutes: "About 20 minutes",
    needs: "A pull-up bar and a treadmill.",
    steps: ["pushups", "squats", "pullups", "cardio", "plank"],
    scored: ["pushups", "squats", "pullups", "cardio", "plank"],
  },
};

export type Result = {
  /** Which chart the value is rated on. Cardio is a run. */
  metric: Metric;
  /** Reps, or seconds. */
  value: number;
  method: "camera" | "typed";
  /** A frame from the camera at a rep, with the body points on it. Stays on the device. */
  snapshot?: Snapshot;
};

/** JPEG data URL, and the 33 body points (0 to 1 across the picture) of the person in it. */
export type Snapshot = { src: string; pose: { x: number; y: number; visibility?: number }[] };

export type Profile = { age: number; sex: Sex };

export function isProfile(p: unknown): p is Profile {
  const x = p as Profile;
  return !!x && Number.isInteger(x.age) && x.age >= MIN_AGE && x.age <= MAX_AGE && (x.sex === "man" || x.sex === "woman");
}

export type ScoredPart = { step: StepId; result: Result; rated: Rated; source: string };

export function rateResult(result: Result, profile: Profile): Rated & { source: string } {
  const levels = levelsFor(result.metric, profile.sex, profile.age);
  return { ...rate(result.value, levels), source: levels.source };
}

/** The FitScore is the average of the points of every scored step. Null until all are done. */
export function fitScore(plan: Plan, results: Partial<Record<StepId, Result>>, profile: Profile) {
  const parts: ScoredPart[] = [];
  for (const step of plan.scored) {
    const result = results[step];
    if (!result) return { score: null, parts };
    const rated = rateResult(result, profile);
    parts.push({ step, result, rated, source: rated.source });
  }
  const score = Math.round(parts.reduce((sum, p) => sum + p.rated.points, 0) / parts.length);
  return { score, parts };
}

export type Strongest = { step: StepId; title: string };

const TYPES: Partial<Record<StepId, string>> = {
  pushups: "The Pusher",
  squats: "The Piston",
  pullups: "The Climber",
  plank: "The Rock",
  highknees: "The Engine",
  cardio: "The Engine",
};

/** The "type" on the share card: named after the exercise with the most points. */
export function strongest(parts: ScoredPart[]): Strongest | null {
  const best = parts.reduce<ScoredPart | null>((a, p) => (!a || p.rated.points > a.rated.points ? p : a), null);
  return best ? { step: best.step, title: TYPES[best.step] ?? "The All-rounder" } : null;
}
