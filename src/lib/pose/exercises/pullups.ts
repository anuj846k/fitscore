import { angleAt, bestSide, distance, LM, type Point } from "../geometry.ts";
import { none, notVisible, outOfPosition, type Counter } from "./types.ts";

/**
 * We measure how far the shoulders are below the hands, compared with the torso length.
 * Hanging with straight arms it is about 0.8; at the top of a pull-up about 0.3.
 * This works from the side and from the front, where the elbow angle is hard to read.
 */
export const HANG_DROP = 0.65;
export const TOP_DROP = 0.45;
/** Above this the person is clearly on the way up from a hang. */
const PULL_DROP = HANG_DROP - 0.1;
/** Arms must also be nearly straight at the bottom. */
export const HANG_ELBOW = 140;
/** The body must rise at least this far from the hang (part of the torso length); less is only jitter. */
const MIN_RISE = 0.15;
/** The mouth must drop this far below the hands (part of the torso length) before the next rep. */
const BELOW_BAR = 0.1;
/** Nobody does a full pull-up faster than this; quicker "reps" are tracking noise. */
export const MIN_REP_MS = 800;
/** The bar does not move, so its height is averaged slowly from where the hands are. By time, so a slow phone counts the same. */
const BAR_SMOOTHING_MS = 200;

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
  barMs: number;
  /** Heights of the hands and shoulders when the arms were longest in this rep, or null before that. */
  low: { hands: number; shoulders: number } | null;
  /** When the hands were first seen below the shoulders, or null while they are up. */
  outSinceMs: number | null;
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
  start: { count: 0, phase: "down", ready: false, pulling: false, bar: null, barMs: 0, low: null, outSinceMs: null, lastRepMs: -Infinity },

  step(state, pose, nowMs) {
    const arm = bestSide(pose, ["Shoulder", "Elbow", "Wrist"] as const);
    const shoulder = middle(pose, [LM.leftShoulder, LM.rightShoulder]);
    const hands = middle(pose, [LM.leftWrist, LM.rightWrist]);
    const hip = middle(pose, [LM.leftHip, LM.rightHip]);
    // The mouth is close to the chin; MediaPipe has no chin point.
    const mouth = middle(pose, [LM.mouthLeft, LM.mouthRight]) ?? (seen(pose[LM.nose]) ? pose[LM.nose] : null);
    if (!arm || !shoulder || !hands || !hip || !mouth) return { state, event: notVisible };
    const torso = distance(shoulder, hip) || 1;
    const longest = state.low ? state.low.shoulders - state.low.hands : 0;
    const low = state.low && shoulder.y - hands.y < longest ? state.low : { hands: hands.y, shoulders: shoulder.y };
    // On a bar the body goes up to the hands. When the hands come down to the body instead, the
    // person is only moving their arms (talking, stretching, letting go of the bar).
    const rise = low.shoulders - shoulder.y;
    const onBar = rise >= MIN_RISE * torso && rise > Math.abs(hands.y - low.hands);
    if (hands.y >= shoulder.y) {
      // A strong pull brings the chest up to the bar; otherwise the hands are down.
      return onBar ? { state, event: none } : outOfPosition(state, nowMs, pullups.pause, "Hang from the bar with straight arms.");
    }

    const bar = state.bar === null ? hands.y : state.bar + (hands.y - state.bar) * (1 - Math.exp((state.barMs - nowMs) / BAR_SMOOTHING_MS));
    const drop = (shoulder.y - bar) / torso;
    const elbow = angleAt(arm.Shoulder, arm.Elbow, arm.Wrist);
    const chinOver = mouth.y < bar;
    const atTop = chinOver && drop <= TOP_DROP;
    const hanging = drop >= HANG_DROP && elbow >= HANG_ELBOW;
    state = { ...state, bar, barMs: nowMs, low, outSinceMs: null };

    if (state.phase === "up") {
      // Wait until the chin is clearly back below the bar.
      if (mouth.y - bar < BELOW_BAR * torso) return { state, event: none };
      state = { ...state, phase: "down", low: { hands: hands.y, shoulders: shoulder.y } };
    }

    if (hanging) {
      return {
        state: { ...state, ready: true, pulling: false },
        event: state.pulling ? { type: "no-rep", reason: "Not counted: chin over the bar.", cue: "chin-over" } : none,
      };
    }
    if (!onBar) return { state, event: none };
    if (atTop) {
      if (state.ready && nowMs - state.lastRepMs >= MIN_REP_MS) {
        return {
          state: { ...state, count: state.count + 1, phase: "up", ready: false, pulling: false, lastRepMs: nowMs },
          event: { type: "rep" },
        };
      }
      if (state.ready) return { state: { ...state, phase: "up", ready: false, pulling: false }, event: none };
      return {
        state: { ...state, phase: "up", pulling: false },
        event: { type: "no-rep", reason: "Not counted: straighten your arms first.", cue: "straight-arms" },
      };
    }
    // Clearly on the way up from a dead hang.
    if (state.ready && drop < PULL_DROP) return { state: { ...state, pulling: true }, event: none };
    return { state, event: none };
  },

  // The bar may look different after a pause (camera moved), so it is learned again.
  pause: (state) => ({ ...state, phase: "down", ready: false, pulling: false, bar: null, low: null }),
  score: (state) => state.count,
  detail: () => null,
};
