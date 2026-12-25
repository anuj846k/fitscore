export type Sex = "man" | "woman";
export type Metric = "pushups" | "chair-stands" | "squats" | "pullups" | "run" | "row" | "plank";

/** Four limits, best first: Excellent, Very good, Good, Fair. Below the last one is Needs work. */
export type Limits = [number, number, number, number];

export type Levels = {
  limits: Limits;
  /** True for times, where a smaller number is better. */
  lowerIsBetter: boolean;
  source: string;
};

export const MIN_AGE = 18;
export const MAX_AGE = 89;

const CSEP = "Canadian Society for Exercise Physiology push-up chart";
const SFT = "Senior Fitness Test chair stand chart (Rikli and Jones)";
const OURS = "FitScore levels, updated as results come in";

/** CSEP push-ups: men from the toes, women from the knees. Age groups 15-19, 20-29, 30-39, 40-49, 50-59, 60-69. */
const PUSHUPS: Record<Sex, Limits[]> = {
  man: [[39, 29, 23, 18], [36, 29, 22, 17], [30, 22, 17, 12], [25, 17, 13, 10], [21, 13, 10, 7], [18, 11, 8, 5]],
  woman: [[33, 25, 18, 12], [30, 21, 15, 10], [27, 20, 13, 8], [24, 15, 11, 5], [21, 11, 7, 2], [17, 12, 5, 2]],
};

/**
 * Chair stands in 30 seconds, 60 and over: the published normal range (25th to 75th percentile)
 * for 60-64, 65-69 ... 90-94, turned into limits: above the range + 3, top of range, middle, bottom.
 */
const CHAIR_RANGES: Record<Sex, [number, number][]> = {
  man: [[14, 19], [12, 18], [12, 17], [11, 17], [10, 15], [8, 14], [7, 12]],
  woman: [[12, 17], [11, 16], [10, 15], [10, 15], [9, 14], [8, 13], [4, 11]],
};
/** Under 60 there is no good public chart, so these are our own starting levels. */
const CHAIR_UNDER_60: Record<Sex, [Limits, Limits]> = {
  man: [[24, 21, 18, 15], [22, 19, 16, 13]],
  woman: [[22, 19, 16, 13], [20, 17, 14, 11]],
};

/** Decade index: 0 under 30, 1 for 30-39 ... 5 for 70 and over. */
const decade = (age: number) => Math.min(5, Math.max(0, Math.floor(age / 10) - 2));

const shift = (limits: Limits, by: number, floor = 1): Limits => limits.map((x) => Math.max(floor, x + by)) as Limits;

export function levelsFor(metric: Metric, sex: Sex, age: number): Levels {
  const d = decade(age);
  switch (metric) {
    case "pushups": {
      const group = age < 20 ? 0 : Math.min(5, Math.floor(age / 10) - 1);
      return { limits: PUSHUPS[sex][group], lowerIsBetter: false, source: CSEP };
    }
    case "chair-stands": {
      if (age < 60) return { limits: CHAIR_UNDER_60[sex][age < 40 ? 0 : 1], lowerIsBetter: false, source: OURS };
      const [lo, hi] = CHAIR_RANGES[sex][Math.min(6, Math.floor((age - 60) / 5))];
      return { limits: [hi + 3, hi, Math.round((lo + hi) / 2), lo], lowerIsBetter: false, source: SFT };
    }
    case "squats":
      return { limits: shift(sex === "man" ? [50, 42, 35, 28] : [45, 38, 32, 25], -3 * d, 5), lowerIsBetter: false, source: OURS };
    case "pullups": {
      const man: Limits[] = [[15, 10, 6, 3], [13, 9, 5, 2], [11, 7, 4, 2], [9, 5, 3, 1], [7, 4, 2, 1], [5, 3, 1, 1]];
      const woman: Limits[] = [[8, 5, 2, 1], [7, 4, 2, 1], [6, 3, 1, 1], [5, 2, 1, 1], [3, 2, 1, 1], [2, 1, 1, 1]];
      return { limits: (sex === "man" ? man : woman)[d], lowerIsBetter: false, source: OURS };
    }
    case "run":
      // 1.5 miles (2.4 km), in seconds.
      return { limits: shift([615, 690, 750, 840], 30 * d + (sex === "woman" ? 90 : 0)), lowerIsBetter: true, source: OURS };
    case "plank":
      // Forearm plank, seconds held in good form.
      return { limits: shift(sex === "man" ? [150, 105, 75, 45] : [130, 95, 65, 40], -10 * d, 10), lowerIsBetter: false, source: OURS };
    case "row":
      // 500 metres on a rowing machine, in seconds.
      return { limits: shift([95, 105, 115, 130], 5 * d + (sex === "woman" ? 18 : 0)), lowerIsBetter: true, source: OURS };
  }
}
