import { distance, LM, tiltFromFloor, type Point } from "../geometry.ts";
import { none, notVisible, outOfPosition, timeLeft, type Counter } from "./types.ts";

export const HIGH_KNEES_MS = 120_000;
/**
 * How far each knee is below its hip, as a share of the torso length: about 0.8 standing, and 0
 * with the thigh level. Heights look the same from every camera angle, and the knee angle does not.
 */
export const KNEE_UP = 0.3;
/** The foot is back under the body. The other leg must also be this straight: in a squat both knees come up. */
export const KNEE_DOWN = 0.55;
/** A knee that comes above this, but not to the hip, is a half lift, and we say so. */
export const HALF_UP = 0.45;
/** Shoulders narrower than this (part of the torso length) mean the person is side-on, where the far knee is hard to see. */
export const SIDE_ON = 0.25;
/** The body must be closer to upright than this. Lying down also moves the knees. */
export const MIN_BODY_TILT = 60;
/** One lift with nothing after it is a step into place, not the start. The clock and the count go back to zero. */
export const FALSE_START_MS = 3000;
/** Nobody lifts their knees faster than this; quicker "lifts" are tracking noise. */
export const MIN_REP_MS = 150;

type Leg = "left" | "right";

export type HighKneesState = {
  count: number;
  /** The knee that is up now, or null. */
  up: Leg | null;
  /** The knee of the last counted lift: the legs must take turns. */
  last: Leg | null;
  lastRepMs: number;
  /** Highest point of a knee (smallest distance below the hip) since the last lift, to spot half lifts. */
  highest: number;
  /** Starts at the first lift. */
  startMs: number | null;
  done: boolean;
  /** When the person was first seen not standing, or null while they stand. */
  outSinceMs: number | null;
};

const middle = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/** Counts every knee that is lifted to about hip height, left and right in turn, for two minutes. */
export const highKnees: Counter<HighKneesState> = {
  start: { count: 0, up: null, last: null, lastRepMs: -Infinity, highest: 1, startMs: null, done: false, outSinceMs: null },

  step(state, pose, nowMs) {
    if (state.done) return { state, event: none };
    // Time runs even while the person is hidden.
    if (state.startMs !== null && nowMs - state.startMs >= HIGH_KNEES_MS) return { state: { ...state, done: true }, event: { type: "done" } };

    if (state.count === 1 && nowMs - state.lastRepMs > FALSE_START_MS) state = { ...highKnees.start, outSinceMs: state.outSinceMs };

    const joints = [LM.leftShoulder, LM.rightShoulder, LM.leftHip, LM.rightHip, LM.leftKnee, LM.rightKnee].map((i) => pose[i]);
    if (joints.some((p) => (p?.visibility ?? 0) < 0.5)) return { state, event: notVisible };
    const [leftShoulder, rightShoulder, leftHip, rightHip, leftKnee, rightKnee] = joints;

    const shoulders = middle(leftShoulder, rightShoulder);
    const hips = middle(leftHip, rightHip);
    if (shoulders.y >= hips.y || tiltFromFloor(shoulders, hips) < MIN_BODY_TILT) {
      return outOfPosition(state, nowMs, highKnees.pause, "Stand up tall, facing the phone.");
    }

    const torso = distance(shoulders, hips) || 1;
    const below = { left: (leftKnee.y - leftHip.y) / torso, right: (rightKnee.y - rightHip.y) / torso };
    let s: HighKneesState = { ...state, outSinceMs: null };
    if (s.up && below[s.up] >= KNEE_DOWN) s = { ...s, up: null, highest: 1 };
    if (s.up) return { state: s, event: none };

    const leg: Leg = below.left < below.right ? "left" : "right";
    if (below[leg === "left" ? "right" : "left"] < KNEE_DOWN) return { state: s, event: none };

    if (below[leg] <= KNEE_UP) {
      const counts = leg !== s.last && nowMs - s.lastRepMs >= MIN_REP_MS;
      if (!counts) return { state: { ...s, up: leg }, event: none };
      return { state: { ...s, up: leg, last: leg, lastRepMs: nowMs, count: s.count + 1, startMs: s.startMs ?? nowMs }, event: { type: "rep" } };
    }
    if (below[leg] >= KNEE_DOWN && s.highest < HALF_UP) {
      const sideOn = Math.abs(leftShoulder.x - rightShoulder.x) < SIDE_ON * torso;
      return {
        state: { ...s, highest: 1 },
        event: sideOn
          ? { type: "no-rep", reason: "Not counted: turn to face the phone.", cue: null }
          : { type: "no-rep", reason: "Not counted: knee up to your hip.", cue: "knees-up" },
      };
    }
    return { state: { ...s, highest: Math.min(s.highest, below[leg]) }, event: none };
  },

  // A lift that was interrupted does not count; the clock keeps running.
  pause: (state) => (state.done ? state : { ...state, up: null, last: null, highest: 1 }),
  score: (state) => state.count,
  detail(state, nowMs) {
    if (state.done) return "Time is up.";
    return state.startMs === null ? "The 2 minutes start with your first lift." : timeLeft(state.startMs, HIGH_KNEES_MS, nowMs);
  },
};
