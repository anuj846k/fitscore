import { isLanguageId, type LanguageId } from "../languages/languages.ts";
import { isCoachId, type CoachId } from "./coaches.ts";
import { isProfile, PLANS, type PlanId, type Profile, type Result, type StepId } from "../score/plans.ts";

/** A finished round, as the results page sends it to the server. Only numbers: no photo and no video. */
export type Round = {
  plan: PlanId;
  coach: CoachId;
  language: LanguageId;
  profile: Profile;
  /** Reps or seconds. */
  results: Partial<Record<StepId, number>>;
};

/** More than people can type in. */
const MAX_RESULT = 9999;

export function roundOf(plan: PlanId, language: LanguageId, profile: Profile, results: Partial<Record<StepId, Result>>): Round {
  return { plan, coach: "calm", language, profile, results: Object.fromEntries(PLANS[plan].scored.map((step) => [step, results[step]?.value])) };
}

/** Another coach talks about the round. Ustad Ji speaks only Hindi. */
export const withCoach = (round: Round, coach: CoachId): Round => ({ ...round, coach, language: coach === "ustad" ? "hi" : round.language });

/** Reads a round that came from a browser. Null when something is missing or is not possible. */
export function parseRound(json: unknown): Round | null {
  let data: Partial<Round>;
  try {
    data = JSON.parse(String(json));
  } catch {
    return null;
  }
  if (!data || typeof data.plan !== "string" || !Object.hasOwn(PLANS, data.plan)) return null;
  if (!isLanguageId(data.language) || !isCoachId(String(data.coach)) || !isProfile(data.profile) || !data.results) return null;
  const { plan, coach, language, results } = data as Round;
  const known = PLANS[plan].scored.map((step) => [step, results[step]] as const);
  if (!known.every(([, value]) => Number.isInteger(value) && value! >= 0 && value! <= MAX_RESULT)) return null;
  return withCoach({ plan, coach, language, profile: { age: data.profile.age, sex: data.profile.sex }, results: Object.fromEntries(known) }, coach);
}
