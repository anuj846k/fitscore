import { angleAt, bestSide, distance, LM, type Point } from "../geometry.ts";
import { none, notVisible, type Counter } from "./types.ts";

/**
 * We measure how far the shoulders are below the hands, compared with the torso length.
 * Hanging with straight arms it is about 0.8; at the top of a pull-up about 0.3.
 * This works from the side and from the front, where the elbow angle is hard to read.
 */
export const HANG_DROP = 0.65;
export const TOP_DROP = 0.45;
/** Arms must also be nearly straight at the bottom. */
export const HANG_ELBOW = 140;
/** The mouth must drop this far below the hands (part of the torso length) before the next rep. */
const BELOW_BAR = 0.1;
/** Nobody does a full pull-up faster than this; quicker "reps" are tracking noise. */
export const MIN_REP_MS = 800;
/** The bar does not move, so its height is averaged slowly from where the hands are. */
const BAR_SMOOTHING = 0.15;

export type PullupState = {
  count: number;
  /** "down" until the chin goes over the bar, then "up" until it is back below. */
  phase: "down" | "up";
  /** True after a dead hang with straight arms, so half reps from the middle do not count. */
  ready: boolean;
  /** True when a pull started from a dead hang but has not reached the bar yet. */
  pulling: boolean;
  /** Height of the bar in the picture, learned from the hands, or null before it is known. */
  bar: number | null;
  lastRepMs: number;
};

const seen = (p: Point | undefined): p is Point => !!p && (p.visibility ?? 0) >= 0.5;

/** Average of the left and right points that can be seen. */
function middle(pose: Point[], indices: number[]): Point | null {
  const pts = indices.map((i) => pose[i]).filter(seen);
  if (pts.length === 0) return null;
  return { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts.reduce((a, p) => a + p.y, 0) / pts.length };
}

export const pullups: Counter<PullupState> = {
  start: { count: 0, phase: "down", ready: false, pulling: false, bar: null, lastRepMs: -Infinity },

  step(state, pose, nowMs) {
    const arm = bestSide(pose, ["Shoulder", "Elbow", "Wrist"] as const);
    const shoulder = middle(pose, [LM.leftShoulder, LM.rightShoulder]);
    const hands = middle(pose, [LM.leftWrist, LM.rightWrist]);
    const hip = middle(pose, [LM.leftHip, LM.rightHip]);
    // The mouth is close to the chin; MediaPipe has no chin point.
    const mouth = middle(pose, [LM.mouthLeft, LM.mouthRight]) ?? (seen(pose[LM.nose]) ? pose[LM.nose] : null);
    if (!arm || !shoulder || !hands || !hip || !mouth) return { state, event: notVisible, reading: null };
    // On a bar the hands are always above the shoulders. If not, the points are wrong in this frame.
    if (hands.y >= shoulder.y) return { state, event: notVisible, reading: null };

    const bar = state.bar === null ? hands.y : state.bar + (hands.y - state.bar) * BAR_SMOOTHING;
    state = { ...state, bar };
    const torso = distance(shoulder, hip) || 1;
    const drop = (shoulder.y - bar) / torso;
    const elbow = angleAt(arm.Shoulder, arm.Elbow, arm.Wrist);
    const chinOver = mouth.y < bar;
    const atTop = chinOver && drop <= TOP_DROP;
    const hanging = drop >= HANG_DROP && elbow >= HANG_ELBOW;
    const reading = `Elbow ${Math.round(elbow / 5) * 5}°, chin ${chinOver ? "over" : "below"} the bar`;

    if (state.phase === "up") {
      // Wait until the chin is clearly back below the bar.
      if (mouth.y - bar < BELOW_BAR * torso) return { state, event: none, reading };
      state = { ...state, phase: "down" };
    }

    if (hanging) {
      return {
        state: { ...state, ready: true, pulling: false },
        event: state.pulling ? { type: "no-rep", reason: "Not counted: pull until your chin is over the bar." } : none,
        reading,
      };
    }
    if (atTop) {
      if (state.ready && nowMs - state.lastRepMs >= MIN_REP_MS) {
        return {
          state: { ...state, count: state.count + 1, phase: "up", ready: false, pulling: false, lastRepMs: nowMs },
          event: { type: "rep" },
          reading,
        };
      }
      if (state.ready) return { state: { ...state, phase: "up", ready: false, pulling: false }, event: none, reading };
      return {
        state: { ...state, phase: "up", pulling: false },
        event: { type: "no-rep", reason: "Not counted: straighten your arms fully at the bottom first." },
        reading,
      };
    }
    // Clearly on the way up from a dead hang.
    if (state.ready && drop < HANG_DROP - 0.1) return { state: { ...state, pulling: true }, event: none, reading };
    return { state, event: none, reading };
  },

  // The bar may look different after a pause (camera moved), so it is learned again.
  pause: (state) => ({ ...state, phase: "down", ready: false, pulling: false, bar: null }),
  score: (state) => state.count,
  detail: () => null,
};
