import { angleAt, belowLine, bestSide, distance, tiltFromFloor } from "../geometry.ts";
import { none, notVisible, outOfPosition, type Counter } from "./types.ts";

/** The elbow bent to this angle or less is the bottom of a rep. */
export const DOWN_ANGLE = 95;
/** The elbow angle needed to learn the first fully raised position. */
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
 * At the top the shoulders must be clearly above the hands (relative to torso length).
 * Straight arms alone can also mean the athlete is reaching out along the floor.
 */
export const MIN_TOP_TORSO = 0.5;
/** The shoulder-height rule only calls "top" with the arms mostly straight, never with bent elbows. */
export const MOSTLY_STRAIGHT = 130;
/** The shoulder-knee line must be closer to flat than this. Standing and moving the arms is not a push-up. */
export const MAX_TILT = 60;
/**
 * The hands are on the floor, so the shoulders are always this far above them (relative to torso
 * length). When they are not, the model has misplaced the body in this frame.
 */
export const MIN_LIFT = 0.1;
/** Nobody does a full push-up faster than this; quicker "reps" are tracking noise. */
export const MIN_REP_MS = 350;
/**
 * How far the hips may sit off the shoulder-knee line at the bottom, as a share of that line's
 * length. Below the line is a sag (the common fault); above it, a slight bend at the hips is
 * normal (and common in knee push-ups), so more room is given. Works for toes and knees.
 */
export const MAX_SAG = 0.1;
export const MAX_PIKE = 0.25;
/** At the top the hips must be up too. Hips left on the floor sit about 0.1 below the line. */
export const MAX_TOP_SAG = 0.07;

export type PushupStyle = "toes" | "knees";

export type PushupState = {
  count: number;
  phase: "up" | "down";
  /** Frames in the bottom part of this rep, and how many of them had the body off the straight line. */
  downFrames: number;
  bentFrames: number;
  lastRepMs: number;
  /** True after the person was seen with straight arms, so a rep cannot start half-way. */
  ready: boolean;
  /** Shoulder height above the hands at the top (picture units), or 0 before it is known. */
  topHeight: number;
  /** Lowest share of the top height since the last top, to spot half reps. */
  lowest: number;
  /** When the person was first seen upright, or null while they are down in position. */
  outSinceMs: number | null;
};

const JOINTS = ["Shoulder", "Elbow", "Wrist", "Hip", "Knee"] as const;

export const pushups: Counter<PushupState> = {
  start: { count: 0, phase: "up", downFrames: 0, bentFrames: 0, lastRepMs: -Infinity, ready: false, topHeight: 0, lowest: 1, outSinceMs: null },

  step(state, pose, nowMs) {
    const side = bestSide(pose, JOINTS);
    if (!side) return { state, event: notVisible };

    const elbow = angleAt(side.Shoulder, side.Elbow, side.Wrist);
    const hips = belowLine(side.Shoulder, side.Knee, side.Hip) / (distance(side.Shoulder, side.Knee) || 1);
    const straight = hips <= MAX_SAG && hips >= -MAX_PIKE;
    const height = side.Wrist.y - side.Shoulder.y;
    const torso = distance(side.Shoulder, side.Hip);
    if (height < MIN_LIFT * torso) return { state, event: none };
    if (tiltFromFloor(side.Shoulder, side.Knee) > MAX_TILT) {
      return outOfPosition(state, nowMs, pushups.pause, "Get down into position, side-on.");
    }
    state = { ...state, outSinceMs: null };
    const lifted = height >= MIN_TOP_TORSO * torso;
    const topAngle = state.ready ? MOSTLY_STRAIGHT : UP_ANGLE;
    const atTop = lifted && hips >= -MAX_PIKE && height >= UP_RATIO * state.topHeight && elbow >= topAngle;

    if (state.phase === "up") {
      // The top height is learned while up; it follows the person if they move.
      const topHeight = Math.max(state.topHeight, height);
      const heightUsable = topHeight >= MIN_TOP_TORSO * torso;
      const share = heightUsable ? height / topHeight : 1;
      const atBottom = elbow <= DOWN_ANGLE || (heightUsable && share <= DEEP_RATIO);

      if (atBottom && state.ready) {
        return { state: { ...state, phase: "down", downFrames: 1, bentFrames: straight ? 0 : 1, topHeight }, event: none };
      }
      if (atTop) {
        const halfRep = state.ready && state.lowest < HALF_RATIO;
        return {
          state: { ...state, ready: true, topHeight, lowest: 1 },
          event: halfRep ? { type: "no-rep", reason: "Not counted: go lower, chest near the floor.", cue: "go-lower" } : none,
        };
      }
      return { state: { ...state, topHeight, lowest: state.ready ? Math.min(state.lowest, share) : state.lowest }, event: none };
    }

    if (atTop) {
      // Start the next top height from here, so it adapts if the person moves nearer or further.
      const next = { ...state, phase: "up" as const, downFrames: 0, bentFrames: 0, lowest: 1, topHeight: height };
      // A real sag lasts. The model can misplace the body for a few frames, so one bad frame is not enough.
      const sagged = state.bentFrames * 2 > state.downFrames;
      if (sagged || hips > MAX_TOP_SAG) {
        return { state: next, event: { type: "no-rep", reason: "Not counted: keep your body straight.", cue: "straight-body" } };
      }
      if (nowMs - state.lastRepMs < MIN_REP_MS) return { state: next, event: none };
      return { state: { ...next, count: state.count + 1, lastRepMs: nowMs }, event: { type: "rep" } };
    }
    return { state: { ...state, downFrames: state.downFrames + 1, bentFrames: state.bentFrames + (straight ? 0 : 1) }, event: none };
  },

  pause: (state) => ({ ...state, phase: "up", downFrames: 0, bentFrames: 0, ready: false, lowest: 1, topHeight: 0 }),
  score: (state) => state.count,
  detail: () => null,
};
