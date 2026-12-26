import type { ExerciseId } from "../pose/exercises/index.ts";
import { COUNT_EVERY, countsFor, HOLD_EVERY, LAST_COUNT, LAST_HOLD, steps, type CueId, type LineId } from "./lines.ts";
import { USTAD_LINES } from "./ustad.ts";

type Coach = {
  name: string;
  /** A Sarvam Bulbul voice. */
  voice: string;
  language: "en-IN" | "hi-IN";
  /** The .env name of a cloned voice ID. When it is set, it is used instead of `voice`. */
  clonedVoiceEnv?: string;
  lines: Record<CueId, string> & Record<string, string>;
};

function englishDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes === 0) return `${seconds} seconds.`;
  const whole = `${minutes} minute${minutes === 1 ? "" : "s"}`;
  return seconds % 60 === 0 ? `${whole}.` : `${whole} ${seconds % 60}.`;
}

const fast = countsFor("highknees");

const calm: Coach = {
  name: "Calm",
  voice: "sunny_en_social",
  language: "en-IN",
  lines: {
    ...Object.fromEntries([...steps(COUNT_EVERY, LAST_COUNT), ...steps(fast.every, fast.last)].map((n) => [`count-${n}`, `${n}!`])),
    ...Object.fromEntries(steps(HOLD_EVERY, LAST_HOLD).map((n) => [`hold-${n}`, englishDuration(n)])),
    "go-lower": "Go a little lower.",
    "stand-tall": "Stand all the way up.",
    "straight-body": "Keep your body in a straight line.",
    "lift-hips": "Lift your hips.",
    "lower-hips": "Lower your hips.",
    "chin-over": "Get your chin over the bar.",
    "straight-arms": "Straighten your arms at the bottom.",
    "knees-up": "Lift your knees higher.",
    "hold-ended": "Good hold. Rest, or try again.",
    "time-up": "Time is up. Well done.",
  },
};

const ustad: Coach = {
  name: "Ustad Ji",
  voice: "ratan_hi_sports",
  language: "hi-IN",
  clonedVoiceEnv: "SARVAM_USTAD_VOICE_ID",
  lines: USTAD_LINES,
};

export const COACHES = { calm, ustad } satisfies Record<string, Coach>;
export type CoachId = keyof typeof COACHES;
export const COACH_IDS = Object.keys(COACHES) as CoachId[];
export const isCoachId = (id: string): id is CoachId => Object.hasOwn(COACHES, id);

/** Resolve exercise-specific dialogue before loading the clip. Other lines share one URL. */
export function coachClipId(coach: CoachId, exercise: ExerciseId, line: LineId) {
  const specific = `${exercise}-${line}`;
  return Object.hasOwn(COACHES[coach].lines, specific) ? specific : line;
}

/**
 * The text and voice for one known line. The voice route only accepts these, so nobody can use
 * it to make the voice say other words.
 */
export function coachLine(coachId: string, line: string): ({ text: string } & Pick<Coach, "voice" | "language" | "clonedVoiceEnv">) | undefined {
  if (!isCoachId(coachId)) return undefined;
  const coach: Coach = COACHES[coachId];
  if (!Object.hasOwn(coach.lines, line)) return undefined;
  return { text: coach.lines[line], voice: coach.voice, language: coach.language, clonedVoiceEnv: coach.clonedVoiceEnv };
}
