import { angleAt, belowLine, bestSide, distance } from "../geometry.ts";
import { none, notVisible, type Counter } from "./types.ts";

/** The elbow bent to this angle or less is the bottom of a rep. */
export const DOWN_ANGLE = 95;
/** The elbow straight to this angle or more is the top of a rep. */
export const UP_ANGLE = 150;
/**
 * The shoulders' height above the hands, as a share of their height at the top. Heights do not
 * change when the camera is at an angle, but the elbow angle does (from the front-side a full
 * rep only shows about 110°). So the bottom also counts when the shoulders drop to this share.
 */
export const DEEP_RATIO = 0.6;
/** Back up to this share of the top height finishes the rep. */
export const UP_RATIO = 0.85;
/** Going below this share, but not to the bottom, is a half rep, and we say so. */
export const HALF_RATIO = 0.8;
/**
 * The shoulder-height rule needs the shoulders clearly raised at the top (as a share of the
 * torso length). Lying flat, tiny jitters would otherwise look like big drops.
 */
export const MIN_TOP_TORSO = 0.5;
/** The shoulder-height rule only calls "top" with the arms mostly straight, never with bent elbows. */
export const MOSTLY_STRAIGHT = 130;
/** Nobody does a full push-up faster than this; quicker "reps" are tracking noise. */
export const MIN_REP_MS = 350;
/**
 * How far the hips may sit off the shoulder-knee line at the bottom, as a share of that line's
 * length. Below the line is a sag (the common fault); above it, a slight bend at the hips is
 * normal (and common in knee push-ups), so more room is given. Works for toes and knees.
 */
export const MAX_SAG = 0.1;
export const MAX_PIKE = 0.25;

export type PushupStyle = "toes" | "knees";

export type PushupState = {
  count: number;
  phase: "up" | "down";
  /** True when the body was straight at the lowest point of this rep, where a sag shows. */
  goodForm: boolean;
  /** Lowest shoulder height in this rep's bottom part. */
  deepest: number;
  lastRepMs: number;
  /** True after the person was seen with straight arms, so a rep cannot start half-way. */
  ready: boolean;
  /** Shoulder height above the hands at the top (picture units), or 0 before it is known. */
  topHeight: number;
  /** Lowest share of the top height since the last top, to spot half reps. */
  lowest: number;
};

const JOINTS = ["Shoulder", "Elbow", "Wrist", "Hip", "Knee"] as const;

export const pushups: Counter<PushupState> = {
  start: { count: 0, phase: "up", goodForm: true, deepest: Infinity, lastRepMs: -Infinity, ready: false, topHeight: 0, lowest: 1 },

  step(state, pose, nowMs) {
    const side = bestSide(pose, JOINTS);
    if (!side) return { state, event: notVisible, reading: null };

    const elbow = angleAt(side.Shoulder, side.Elbow, side.Wrist);
    const hips = belowLine(side.Shoulder, side.Knee, side.Hip) / (distance(side.Shoulder, side.Knee) || 1);
    const straight = hips <= MAX_SAG && hips >= -MAX_PIKE;
    const height = side.Wrist.y - side.Shoulder.y;
    const torso = distance(side.Shoulder, side.Hip);
    const reading = `Elbow ${Math.round(elbow / 5) * 5}°`;

    if (state.phase === "up") {
      // The top height is learned while up; it follows the person if they move.
      const topHeight = Math.max(state.topHeight, height);
      const heightUsable = topHeight >= MIN_TOP_TORSO * torso;
      const share = heightUsable ? height / topHeight : 1;
      const atTop = elbow >= UP_ANGLE || (state.ready && heightUsable && share >= UP_RATIO && elbow >= MOSTLY_STRAIGHT);
      const atBottom = elbow <= DOWN_ANGLE || (heightUsable && share <= DEEP_RATIO);

      if (atBottom && state.ready) {
        return { state: { ...state, phase: "down", goodForm: straight, deepest: height, topHeight }, event: none, reading };
      }
      if (atTop) {
        const halfRep = state.ready && state.lowest < HALF_RATIO;
        return {
          state: { ...state, ready: true, topHeight, lowest: 1 },
          event: halfRep ? { type: "no-rep", reason: "Not counted: go lower, until your chest is close to the floor." } : none,
          reading,
        };
      }
      return { state: { ...state, topHeight, lowest: state.ready ? Math.min(state.lowest, share) : state.lowest }, event: none, reading };
    }

    // Bottom part of the rep: judge the body line at the lowest point, where a sag shows.
    const lower = height < state.deepest;
    const now = { ...state, deepest: lower ? height : state.deepest, goodForm: lower ? straight : state.goodForm };
    const share = state.topHeight >= MIN_TOP_TORSO * torso ? height / state.topHeight : 0;
    if (elbow >= UP_ANGLE || (share >= UP_RATIO && elbow >= MOSTLY_STRAIGHT)) {
      // Start the next top height from here, so it adapts if the person moves nearer or further.
      const next = { ...now, phase: "up" as const, goodForm: true, deepest: Infinity, lowest: 1, topHeight: height };
      if (!now.goodForm) {
        return { state: next, event: { type: "no-rep", reason: "Not counted: your hips dropped. Keep shoulders, hips and knees in a line." }, reading };
      }
      if (nowMs - state.lastRepMs < MIN_REP_MS) return { state: next, event: none, reading };
      return { state: { ...next, count: state.count + 1, lastRepMs: nowMs }, event: { type: "rep" }, reading };
    }
    return { state: now, event: none, reading };
  },

  pause: (state) => ({ ...state, phase: "up", goodForm: true, deepest: Infinity, ready: false, lowest: 1, topHeight: 0 }),
  score: (state) => state.count,
  detail: () => null,
};
