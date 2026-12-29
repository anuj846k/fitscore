import { addDays } from "../../../src/lib/calendar.ts";
import { levelsFor } from "../../../src/lib/score/levels.ts";
import type { Profile, StepId } from "../../../src/lib/score/plans.ts";

/** The exercises of the daily challenge, in the order they come back. All four need only a phone. */
export const DAILY = ["pushups", "squats", "highknees", "plank"] as const;
export type DailyExercise = (typeof DAILY)[number];
export const isDaily = (id: unknown): id is DailyExercise => DAILY.includes(id as DailyExercise);

/** Dates are local days, YYYY-MM-DD. Values are reps, or seconds for the plank. */
export type DailyResult = { date: string; exercise: DailyExercise; value: number; target: number };
export type TestValues = Partial<Record<StepId, number>>;

/** Why the target is what it is, so people can trust it. */
export type Reason = "first" | "test" | "up" | "same";
export type Challenge = { exercise: DailyExercise; target: number; reason: Reason };

/** One step harder: about 5%, and never less than this. */
const STEP: Record<DailyExercise, number> = { pushups: 1, squats: 1, highknees: 5, plank: 5 };

const roundTo = (value: number, step: number) => Math.max(step, Math.round(value / step) * step);

/**
 * The first target is half of the person's test result, or half of "Good" for their age and sex. After that it goes
 * one step up when they reached it, and down to what they did when they did not. So it is hard, but always possible.
 */
export function challengeFor(exercise: DailyExercise, profile: Profile, done: DailyResult[], test?: TestValues): Challenge {
  const step = STEP[exercise];
  const last = done.findLast((d) => d.exercise === exercise);
  if (last && last.value >= last.target) {
    return { exercise, target: last.target + roundTo(last.target * 0.05, step), reason: "up" };
  }
  if (last) return { exercise, target: Math.max(1, last.value), reason: "same" };
  const tested = test?.[exercise];
  if (tested) return { exercise, target: roundTo(tested / 2, step), reason: "test" };
  return { exercise, target: roundTo(levelsFor(exercise, profile.sex, profile.age).limits[2] / 2, step), reason: "first" };
}

/** The exercise after the one that was done last. `skip` is how often people asked for another one. */
export function nextExercise(done: DailyResult[], skip = 0): DailyExercise {
  const last = done.at(-1);
  const after = last ? DAILY.indexOf(last.exercise) + 1 : 0;
  return DAILY[(after + skip) % DAILY.length];
}

/** 0 is Sunday, as in Date.getDay(). */
export const weekday = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();
export const isRest = (date: string, restDays: number[]) => restDays.includes(weekday(date));

/** Days in a row with a challenge. A rest day does not break it, and today does not until it is over. */
export function streak(done: DailyResult[], restDays: number[], today: string): number {
  const dates = new Set(done.map((d) => d.date));
  const first = done[0]?.date ?? today;
  let count = 0;
  for (let day = today; day >= first; day = addDays(day, -1)) {
    if (dates.has(day)) count++;
    else if (day !== today && !isRest(day, restDays)) break;
  }
  return count;
}

/** The lengths of a streak that people can be proud of. */
const MILESTONES = [3, 7, 14, 30, 50, 100, 200, 365];

/** The next milestone after this many days, or null after the last one. */
export const nextMilestone = (days: number) => MILESTONES.find((m) => m > days) ?? null;
export const isMilestone = (days: number) => MILESTONES.includes(days);

/** `missed` is a day after people started, with no challenge and no rest. `open` is any other day. */
export type DayState = "done" | "rest" | "today" | "missed" | "open";
/** `kept` is a day that keeps the streak: a done day, or a rest day after one. */
export type Day = { date: string; state: DayState; kept: boolean };

/** The seven days of a week, from Monday: this week, or one some weeks ago. */
export function weekOf(today: string, done: DailyResult[], restDays: number[], weeksAgo = 0): Day[] {
  const monday = addDays(today, -((weekday(today) + 6) % 7) - 7 * weeksAgo);
  const first = done[0]?.date ?? today;
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    const state: DayState = done.some((d) => d.date === date)
      ? "done"
      : isRest(date, restDays)
        ? "rest"
        : date === today
          ? "today"
          : date < today && date > first
            ? "missed"
            : "open";
    const kept = state === "done" || (state === "rest" && date <= today && streak(done, restDays, date) > 0);
    return { date, state, kept };
  });
}
