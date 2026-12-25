import { COUNT_EVERY, HOLD_EVERY, LAST_COUNT, LAST_HOLD, steps, type CueId } from "./lines.ts";

type Coach = {
  name: string;
  /** A Sarvam Bulbul voice. */
  voice: string;
  language: "en-IN" | "hi-IN";
  /** The .env name of a cloned voice ID. When it is set, it is used instead of `voice`. */
  clonedVoiceEnv?: string;
  cues: Record<CueId, string>;
  /** The line for every 5th rep, and for every 30 seconds of a hold. */
  count: (reps: number) => string;
  hold: (seconds: number) => string;
};

function englishDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes === 0) return `${seconds} seconds.`;
  const whole = `${minutes} minute${minutes === 1 ? "" : "s"}`;
  return seconds % 60 === 0 ? `${whole}.` : `${whole} ${seconds % 60}.`;
}

const calm: Coach = {
  name: "Calm",
  voice: "sunny_en_social",
  language: "en-IN",
  cues: {
    "go-lower": "Go a little lower.",
    "stand-tall": "Stand all the way up.",
    "straight-body": "Keep your body in a straight line.",
    "lift-hips": "Lift your hips.",
    "lower-hips": "Lower your hips.",
    "chin-over": "Get your chin over the bar.",
    "straight-arms": "Straighten your arms at the bottom.",
    "hold-ended": "Good hold. Rest, or try again.",
    "time-up": "Time is up. Well done.",
  },
  count: (reps) => `${reps}!`,
  hold: englishDuration,
};

/** Hindi words for 5, 10 ... 100. Written out, so the voice never reads a number the wrong way. */
const FIVES = [
  "पाँच", "दस", "पंद्रह", "बीस", "पच्चीस", "तीस", "पैंतीस", "चालीस", "पैंतालीस", "पचास",
  "पचपन", "साठ", "पैंसठ", "सत्तर", "पचहत्तर", "अस्सी", "पचासी", "नब्बे", "पचानवे", "सौ",
];
const CHEERS = ["शाबाश!", "रुकना नहीं!", "चल, और!", "बहुत बढ़िया, पुत्तर!"];
/** Every 30 seconds of a plank, up to 5 minutes. */
const HOLDS = [
  "तीस सेकंड! टिका रह!",
  "एक मिनट! शाबाश!",
  "डेढ़ मिनट! हिलना नहीं!",
  "दो मिनट! कमाल है!",
  "ढाई मिनट! बस थोड़ा और!",
  "तीन मिनट! शेर है तू!",
  "साढ़े तीन मिनट! टिका रह!",
  "चार मिनट! शाबाश, पुत्तर!",
  "साढ़े चार मिनट! हिलना नहीं!",
  "पाँच मिनट! उस्ताद खुश हुआ!",
];

/** A strict, caring old-school coach. Our own character and our own lines. */
const ustad: Coach = {
  name: "Ustad Ji",
  voice: "ratan_hi_sports",
  language: "hi-IN",
  clonedVoiceEnv: "SARVAM_USTAD_VOICE_ID",
  cues: {
    "go-lower": "थोड़ा और नीचे!",
    "stand-tall": "पूरा ऊपर उठ, सीना तान के!",
    "straight-body": "कमर सीधी रख, पुत्तर!",
    "lift-hips": "कमर ऊपर उठा!",
    "lower-hips": "कमर नीचे, सीधी लाइन!",
    "chin-over": "ठुड्डी रॉड के ऊपर! ज़ोर लगा!",
    "straight-arms": "पहले हाथ पूरे सीधे कर!",
    "hold-ended": "अच्छा किया! साँस ले, फिर से!",
    "time-up": "बस! समय पूरा। आज का पसीना, कल की जीत!",
  },
  count: (reps) => `${FIVES[reps / COUNT_EVERY - 1]}! ${CHEERS[(reps / COUNT_EVERY - 1) % CHEERS.length]}`,
  hold: (seconds) => HOLDS[seconds / HOLD_EVERY - 1],
};

export const COACHES = { calm, ustad } satisfies Record<string, Coach>;
export type CoachId = keyof typeof COACHES;
export const COACH_IDS = Object.keys(COACHES) as CoachId[];
export const isCoachId = (id: string): id is CoachId => Object.hasOwn(COACHES, id);

const COUNTS = new Set(steps(COUNT_EVERY, LAST_COUNT).map((n) => `count-${n}`));
const TIMES = new Set(steps(HOLD_EVERY, LAST_HOLD).map((n) => `hold-${n}`));

/**
 * The text and voice for one known line. The voice route only accepts these, so nobody can use
 * it to make the voice say other words.
 */
export function coachLine(coachId: string, line: string): ({ text: string } & Pick<Coach, "voice" | "language" | "clonedVoiceEnv">) | undefined {
  if (!isCoachId(coachId)) return undefined;
  const coach: Coach = COACHES[coachId];
  const number = Number(line.slice(line.indexOf("-") + 1));
  const text = Object.hasOwn(coach.cues, line)
    ? coach.cues[line as CueId]
    : COUNTS.has(line)
      ? coach.count(number)
      : TIMES.has(line)
        ? coach.hold(number)
        : undefined;
  return text ? { text, voice: coach.voice, language: coach.language, clonedVoiceEnv: coach.clonedVoiceEnv } : undefined;
}
