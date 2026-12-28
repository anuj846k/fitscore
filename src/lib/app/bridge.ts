import { isCoachChoice, type CoachChoice } from "../coach/coaches.ts";
import { parseRound, type Round } from "../coach/round.ts";
import { isLanguageId, type LanguageId } from "../languages/languages.ts";
import { isExerciseId, type ExerciseId } from "../pose/exercises/index.ts";

/*
 * What the phone app (mobile/) and the two pages that it shows from this site tell each other.
 * The app sends the settings after the "#" of the address. Browsers do not send that part to a server.
 */

export type CameraSettings = {
  /** Reps or seconds to reach, or null for "as many as you can". */
  target: number | null;
  language: LanguageId;
  coach: CoachChoice;
};

/** Written by the camera page, read by the app. */
export type AppMessage =
  | { type: "result"; exercise: ExerciseId; value: number }
  | { type: "target" }
  /** People want to allow the camera in the settings of the phone. */
  | { type: "settings" }
  /** People want to count without the camera, for example because it does not start. */
  | { type: "byHand" }
  | { type: "close" };

const encode = (value: unknown) => `#${encodeURIComponent(JSON.stringify(value))}`;

function decode(hash: string): unknown {
  try {
    return JSON.parse(decodeURIComponent(hash.replace(/^#/, "")));
  } catch {
    return null;
  }
}

export const cameraPath = (exercise: ExerciseId, settings: CameraSettings) => `/app/camera/${exercise}${encode(settings)}`;
export const coachPath = (round: Round) => `/app/coach${encode(round)}`;

/** The settings from the address. Anything that is missing or not possible becomes the normal setting. */
export function readCameraSettings(hash: string): CameraSettings {
  const data = (decode(hash) ?? {}) as Partial<CameraSettings>;
  return {
    target: Number.isInteger(data.target) && data.target! > 0 ? data.target! : null,
    language: isLanguageId(data.language) ? data.language : "en",
    coach: isCoachChoice(String(data.coach)) ? data.coach! : "calm",
  };
}

export const readRound = (hash: string): Round | null => parseRound(JSON.stringify(decode(hash)));

/** Reads a message in the app. Null when it did not come from the camera page or is broken. */
export function readMessage(raw: unknown): AppMessage | null {
  let data: Partial<Extract<AppMessage, { type: "result" }>> | null;
  try {
    data = JSON.parse(String(raw));
  } catch {
    return null;
  }
  switch (data?.type as AppMessage["type"] | undefined) {
    case "result": {
      const { exercise, value } = data!;
      if (!isExerciseId(String(exercise)) || !Number.isInteger(value) || value! < 0) return null;
      return { type: "result", exercise: exercise!, value: value! };
    }
    case "target":
    case "settings":
    case "byHand":
    case "close":
      return { type: data!.type } as AppMessage;
    default:
      return null;
  }
}
