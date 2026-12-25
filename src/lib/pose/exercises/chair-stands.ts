import { sitStandCounter } from "./sit-stand.ts";

/** Knee angle when seated on the chair. */
export const SIT_KNEE = 115;
/** At the end of the 30 seconds, a stand that is more than halfway up still counts (Senior Fitness Test rule). */
export const HALF_UP_KNEE = 135;
export const CHAIR_MS = 30_000;

export const chairStands = sitStandCounter({
  lowKnee: SIT_KNEE,
  durationMs: CHAIR_MS,
  startOn: "rise",
  halfUpKnee: HALF_UP_KNEE,
  halfDown: null,
  halfUp: "Not counted: stand up fully, with your hips and knees straight.",
});
