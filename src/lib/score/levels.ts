export type Sex = "man" | "woman";
export const METRICS = ["pushups", "squats", "highknees", "pullups", "run", "plank"] as const;
export type Metric = (typeof METRICS)[number];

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

type Source = {
  /** Shown under a result. */
  name: string;
  /** One or two sentences for the scoring page. */
  note: string;
  links: { label: string; url: string }[];
};

/** Where each chart comes from. The limits below follow these numbers. */
export const SOURCES: Record<Metric, Source> = {
  pushups: {
    name: "Canadian Society for Exercise Physiology push-up chart",
    note: "A published chart, used as it is.",
    links: [{ label: "Push-up chart", url: "https://getfitcraft.com/blog/how-many-push-ups-should-i-be-able-to-do" }],
  },
  squats: {
    name: "one-minute sit-to-stand studies",
    note: "Set from three studies of standing up from a chair for one minute. A squat goes a little deeper, so our numbers are slightly lower.",
    links: [
      { label: "Switzerland", url: "https://econpapers.repec.org/RePEc:spr:ijphth:v:58:y:2013:i:6:p:949-953" },
      { label: "Chile", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11778653/" },
      { label: "Portugal", url: "https://recipp.ipp.pt/server/api/core/bitstreams/6edca688-7fa3-4aa3-8660-1b56ca509c93/content" },
    ],
  },
  highknees: {
    name: "two-minute step test studies",
    note: "Set from the 2-minute step test used in health care. That test counts one knee and we count both, so our numbers are double.",
    links: [
      { label: "Step test", url: "https://www.sralab.org/rehabilitation-measures/2-minute-step-test" },
      { label: "Ages 20 to 60", url: "https://journals.lww.com/jsip/fulltext/2023/07010/two_minute_step_test__estimating_normative.5.aspx" },
    ],
  },
  pullups: {
    name: "FitScore estimate, from US Marine Corps tables and fitness guides",
    note: "Our estimate. We found no study of ordinary adults, so we used US Marine Corps tables and fitness guides.",
    links: [
      { label: "Marine Corps", url: "https://www.usamm.com/blogs/news/marine-corps-pft-cft-standards" },
      { label: "Fitness guide", url: "https://www.topendsports.com/testing/norms/pull-up.htm" },
    ],
  },
  run: {
    name: "Cooper Institute 1.5-mile run norms",
    note: "Published numbers for each age, used as they are.",
    links: [
      {
        label: "Run norms",
        url: "https://med.libretexts.org/Courses/De_Anza_College/Fit_Happens%3A_Essential_Principles_of_Fitness_Wellness_and_Health_-_Lab_Compendium/03%3A_Cardiorespiratory_Endurance/3.01%3A_Cooper_15_Mile_RunWalk_Assessment_(Lab_31)",
      },
    ],
  },
  plank: {
    name: "college plank study, adjusted for age",
    note: "Set from a study of 471 college students. The numbers for older people are our estimate.",
    links: [{ label: "Plank study", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4096102/" }],
  },
};

/** CSEP push-ups: men from the toes, women from the knees. Age groups 15-19, 20-29, 30-39, 40-49, 50-59, 60-69. */
const PUSHUPS: Record<Sex, Limits[]> = {
  man: [[39, 29, 23, 18], [36, 29, 22, 17], [30, 22, 17, 12], [25, 17, 13, 10], [21, 13, 10, 7], [18, 11, 8, 5]],
  woman: [[33, 25, 18, 12], [30, 21, 15, 10], [27, 20, 13, 8], [24, 15, 11, 5], [21, 11, 7, 2], [17, 12, 5, 2]],
};

/**
 * The other charts, for under 30, 30-39, 40-49, 50-59, 60-69, and 70 and over.
 * Fair starts at about the 20th percentile of the study, Good at the 40th, Very good at the 60th
 * and Excellent at the 80th. So an average person gets about 50 points.
 */
const CHARTS: Record<Exclude<Metric, "pushups">, Record<Sex, Limits[]>> = {
  // Repetitions in 60 seconds. Median of the three studies under 30: 44 men, 42 women, minus 10% for the depth.
  squats: {
    man: [[50, 43, 37, 31], [46, 40, 34, 29], [43, 37, 32, 27], [39, 33, 29, 24], [35, 30, 26, 22], [31, 27, 23, 20]],
    woman: [[47, 40, 35, 29], [44, 37, 32, 27], [40, 34, 30, 25], [37, 31, 27, 23], [33, 28, 25, 21], [30, 25, 22, 19]],
  },
  // Knee lifts in 2 minutes, left and right both counted.
  highknees: {
    man: [[255, 230, 205, 180], [245, 220, 195, 170], [235, 210, 185, 160], [225, 200, 175, 150], [215, 190, 165, 140], [205, 180, 155, 130]],
    woman: [[240, 215, 190, 165], [230, 205, 180, 155], [220, 195, 170, 145], [210, 185, 160, 135], [200, 175, 150, 125], [190, 165, 140, 115]],
  },
  // Men lose reps with age as in the push-up chart. Women's top results follow the Marine Corps maximums.
  pullups: {
    man: [[15, 10, 6, 3], [13, 9, 5, 2], [11, 7, 4, 2], [9, 5, 3, 1], [7, 4, 2, 1], [5, 3, 1, 1]],
    woman: [[8, 5, 2, 1], [7, 4, 2, 1], [5, 3, 2, 1], [4, 2, 1, 1], [3, 2, 1, 1], [2, 1, 1, 1]],
  },
  // 1.5 miles (2.4 km), in seconds: the 80th, 60th, 40th and 20th percentile. 70 and over is worked out from a table with fewer percentiles.
  run: {
    man: [[608, 687, 749, 838], [638, 709, 773, 873], [669, 745, 830, 932], [728, 833, 914, 1050], [805, 920, 1039, 1213], [905, 1051, 1203, 1427]],
    woman: [[716, 805, 905, 1031], [773, 873, 956, 1098], [818, 917, 1031, 1183], [914, 1039, 1150, 1317], [1006, 1132, 1255, 1435], [1076, 1258, 1430, 1651]],
  },
  // Seconds held in good form.
  plank: {
    man: [[155, 120, 95, 80], [145, 110, 90, 75], [135, 105, 80, 70], [120, 95, 75, 65], [110, 85, 70, 60], [100, 80, 60, 50]],
    woman: [[110, 85, 65, 50], [105, 80, 60, 50], [100, 75, 60, 45], [95, 75, 55, 45], [90, 70, 55, 40], [85, 65, 50, 40]],
  },
};

export function levelsFor(metric: Metric, sex: Sex, age: number): Levels {
  const decade = Math.floor(age / 10);
  const limits =
    metric === "pushups"
      ? PUSHUPS[sex][age < 20 ? 0 : Math.min(5, decade - 1)]
      : CHARTS[metric][sex][Math.min(5, Math.max(0, decade - 2))];
  return { limits, lowerIsBetter: metric === "run", source: SOURCES[metric].name };
}
