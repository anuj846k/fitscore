import { isCoachChoice, type CoachChoice } from "../../../src/lib/coach/coaches.ts";
import { isLanguageId, type LanguageId } from "../../../src/lib/languages/languages.ts";
import { fitScore, isProfile, PLANS, type Profile, type Result, type StepId } from "../../../src/lib/score/plans.ts";
import { decodeShare } from "../../../src/lib/share.ts";
import { isDaily, type DailyResult, type TestValues } from "./daily.ts";

/** A finished FitScore test. `rival` is the score of the friend who sent a challenge. */
export type Test = { date: string; score: number; values: TestValues; rival?: number };

/** All that the app keeps, on the phone only. */
export type Saved = {
  profile: Profile | null;
  language: LanguageId;
  coach: CoachChoice;
  /** Weekdays without a challenge. 0 is Sunday. */
  restDays: number[];
  daily: DailyResult[];
  /** The results of a test that is not finished yet. */
  running: TestValues;
  tests: Test[];
  /** People agreed that the coach sends their results to our server and to Sarvam AI. */
  coachAllowed: boolean;
  /** The share code of a friend's result, until it is beaten. */
  rival: string | null;
};

export const EMPTY: Saved = { profile: null, language: "en", coach: "calm", restDays: [3, 0], daily: [], running: {}, tests: [], coachAllowed: false, rival: null };

/** The app does the home round: it needs only a phone. */
export const TEST_PLAN = PLANS.home;
export const TEST_STEPS = TEST_PLAN.steps;

const isDate = (x: unknown) => typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x);
const isCount = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 0;
const list = <T,>(x: unknown, ok: (item: T) => boolean): T[] => (Array.isArray(x) ? x.filter((item) => item && ok(item)) : []);

const values = (x: unknown): TestValues =>
  x && typeof x === "object" ? Object.fromEntries(Object.entries(x).filter(([step, value]) => TEST_STEPS.includes(step as StepId) && isCount(value))) : {};

const isFinished = (v: TestValues) => TEST_STEPS.every((step) => v[step] !== undefined);

/** Reads and checks the saved text. Anything broken is left out, so the app always starts. */
export function parseSaved(raw: string | null): Saved {
  let data: Partial<Saved> | null;
  try {
    data = JSON.parse(raw ?? "null");
  } catch {
    return EMPTY;
  }
  if (!data || typeof data !== "object") return EMPTY;
  return {
    profile: isProfile(data.profile) ? data.profile : null,
    language: isLanguageId(data.language) ? data.language : EMPTY.language,
    coach: isCoachChoice(String(data.coach)) ? data.coach! : EMPTY.coach,
    restDays: Array.isArray(data.restDays) ? data.restDays.filter((d) => isCount(d) && d < 7) : EMPTY.restDays,
    daily: list<DailyResult>(data.daily, (d) => isDate(d.date) && isDaily(d.exercise) && isCount(d.value) && isCount(d.target)),
    running: values(data.running),
    tests: list<Test>(data.tests, (t) => isDate(t.date) && isCount(t.score) && t.score <= 100 && isFinished(values(t.values)) && (t.rival === undefined || isCount(t.rival))),
    // Only a clear yes counts.
    coachAllowed: data.coachAllowed === true,
    rival: typeof data.rival === "string" && decodeShare(data.rival) ? data.rival : null,
  };
}

/** The numbers of a test in the form that the scoring needs. */
export const asResults = (v: TestValues): Partial<Record<StepId, Result>> =>
  Object.fromEntries(TEST_STEPS.filter((step) => v[step] !== undefined).map((step) => [step, { metric: step, value: v[step], method: "camera" }]));

export const scoreOf = (v: TestValues, profile: Profile) => fitScore(TEST_PLAN, asResults(v), profile);

/** One result a day: the better one stays when people do the challenge twice. */
export function withDaily(saved: Saved, result: DailyResult): Saved {
  const before = saved.daily.find((d) => d.date === result.date);
  if (before && before.exercise === result.exercise && before.value > result.value) return saved;
  return { ...saved, daily: [...saved.daily.filter((d) => d.date !== result.date), result] };
}

/** Nobody can get more than 100, so there the same score wins too. */
export const beats = (score: number, rival: number) => score > rival || (score === 100 && rival === 100);

/** Adds one exercise to the running test. The last one finishes it and gives the FitScore. */
export function withTestStep(saved: Saved, step: StepId, value: number, today: string): Saved {
  const running = { ...saved.running, [step]: value };
  const score = saved.profile && isFinished(running) ? scoreOf(running, saved.profile).score : null;
  if (score === null) return { ...saved, running };
  const rival = saved.rival ? decodeShare(saved.rival)?.score : undefined;
  const test: Test = { date: today, score, values: running, ...(rival === undefined ? {} : { rival }) };
  return { ...saved, running: {}, tests: [...saved.tests, test], rival: rival !== undefined && beats(score, rival) ? null : saved.rival };
}

/** The next exercise of the running test, or the first one of a new test. */
export const nextTestStep = (running: TestValues): StepId => TEST_STEPS.find((step) => running[step] === undefined) ?? TEST_STEPS[0];
