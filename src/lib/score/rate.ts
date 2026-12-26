import type { Levels } from "./levels.ts";

export const RATINGS = ["Needs work", "Fair", "Good", "Very good", "Excellent"] as const;
export type Rating = (typeof RATINGS)[number];

export const MIN_POINTS = 0;
export const MAX_POINTS = 100;
/** Points at the start of each rating: Needs work, Fair, Good, Very good, Excellent, and the top. */
const BAND_POINTS = [0, 20, 40, 60, 80, 100];

export type Rated = {
  rating: Rating;
  points: number;
  /** The next limit to reach and the rating it gives, or null at the top. */
  next: { value: number; rating: Rating } | null;
};

/** The results where each step of 20 points starts: 0 points, Fair, Good, Very good, Excellent, and 100 points. */
function pointEdges({ limits: [excellent, veryGood, good, fair], lowerIsBetter }: Levels): number[] {
  // Negative for times, where a smaller number is better.
  const span = excellent - fair;
  return [lowerIsBetter ? fair - span : 0, fair, good, veryGood, excellent, excellent + span / 2];
}

/** The result, in whole reps or seconds, that gives about this many points. */
export function resultFor(points: number, levels: Levels): number {
  const edges = pointEdges(levels);
  const band = Math.min(4, Math.floor(points / 20));
  return Math.round(edges[band] + (edges[band + 1] - edges[band]) * (points / 20 - band));
}

/** The easiest result that gives all 100 points. */
export function fullScoreResult(levels: Levels): number {
  const easier = levels.lowerIsBetter ? 1 : -1;
  let value = resultFor(MAX_POINTS, levels);
  while (rate(value + easier, levels).points === MAX_POINTS) value += easier;
  return value;
}

/**
 * Turns a result into a rating and points. Inside each rating the points rise smoothly,
 * so one more rep always helps. No reps is 0; the top (100) is half a rating step past Excellent.
 */
export function rate(value: number, levels: Levels): Rated {
  const sign = levels.lowerIsBetter ? -1 : 1;
  const edges = pointEdges(levels).map((x) => x * sign);
  const v = value * sign;

  let band = 0;
  while (band < 4 && v >= edges[band + 1]) band++;
  const from = edges[band];
  const to = edges[band + 1];
  const k = to === from ? 1 : Math.min(1, Math.max(0, (v - from) / (to - from)));
  const points = Math.round(BAND_POINTS[band] + k * (BAND_POINTS[band + 1] - BAND_POINTS[band]));

  return {
    rating: RATINGS[band],
    points: Math.min(MAX_POINTS, Math.max(MIN_POINTS, points)),
    next: band < 4 ? { value: levels.limits[3 - band], rating: RATINGS[band + 1] } : null,
  };
}
