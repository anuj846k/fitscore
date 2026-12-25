import { sitStandCounter } from "./sit-stand.ts";

/** Thighs about level with the floor. */
export const SQUAT_KNEE = 100;
export const SQUAT_MS = 60_000;

export const squats = sitStandCounter({
  lowKnee: SQUAT_KNEE,
  durationMs: SQUAT_MS,
  startOn: "rise",
  halfDown: "Not counted: go lower, thighs level.",
  halfUp: "Not counted: stand all the way up.",
});
