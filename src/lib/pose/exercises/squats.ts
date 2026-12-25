import { sitStandCounter } from "./sit-stand.ts";

/** Thighs about level with the floor. */
export const SQUAT_KNEE = 100;
export const SQUAT_MS = 60_000;

export const squats = sitStandCounter({
  lowKnee: SQUAT_KNEE,
  durationMs: SQUAT_MS,
  startOn: "rise",
  halfUpKnee: null,
  halfDown: "Not counted: go lower, until your thighs are level with the floor.",
  halfUp: "Not counted: stand up fully, with your hips and knees straight.",
});
