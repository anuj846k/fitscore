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

/**
 * Turns a result into a rating and points. Inside each rating the points rise smoothly,
 * so one more rep always helps. No reps is 0; the top (100) is half a rating step past Excellent.
 */
export function rate(value: number, levels: Levels): Rated {
  const sign = levels.lowerIsBetter ? -1 : 1;
  const [excellent, veryGood, good, fair] = levels.limits.map((x) => x * sign);
  const v = value * sign;
  const span = excellent - fair;
  const floor = levels.lowerIsBetter ? fair - span : 0;
  const top = excellent + span / 2;
  const edges = [floor, fair, good, veryGood, excellent, top];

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
