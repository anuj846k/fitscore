import type { CueId } from "../../coach/lines.ts";
import { angleAt, belowLine, bestSide, distance, tiltFromFloor } from "../geometry.ts";
import { formatSeconds, none, notVisible, type Counter, type ExerciseEvent } from "./types.ts";

/** The body must be close to flat; a standing person is not planking. */
export const MAX_TILT = 35;
/** The shoulders must be this far above the elbows (part of the body length): lying flat is not a plank. */
export const MIN_LIFT = 0.1;
/**
 * How far the hips may sit below (sag) or above (pike) the shoulder-ankle line, as part of the
 * body length. A little extra room above, because a slight pike is safer than a sag.
 */
export const MAX_SAG = 0.06;
export const MAX_PIKE = 0.09;
/** The knees must be this straight. Resting on the knees bends them to about 140°. */
export const MIN_KNEE = 150;
/** Short wobbles are forgiven. After this long out of position, the hold ends. */
export const GRACE_MS = 1000;

export type PlankState = {
  holding: boolean;
  startMs: number;
  /** When the form first broke during this hold, or null. */
  badSinceMs: number | null;
  bestMs: number;
};

const JOINTS = ["Shoulder", "Elbow", "Hip", "Knee", "Ankle"] as const;

function heldMs(state: PlankState, nowMs: number) {
  if (!state.holding) return 0;
  return (state.badSinceMs ?? nowMs) - state.startMs;
}

/** Marks the form as broken; ends the hold when it stays broken past the grace time. */
function breakForm(state: PlankState, nowMs: number, reason: string, cue: CueId | null = null): { state: PlankState; event: ExerciseEvent } {
  if (!state.holding) return { state, event: { type: "warn", reason, cue } };
  const badSinceMs = state.badSinceMs ?? nowMs;
  if (nowMs - badSinceMs <= GRACE_MS) return { state: { ...state, badSinceMs }, event: { type: "warn", reason, cue } };
  const bestMs = Math.max(state.bestMs, badSinceMs - state.startMs);
  return {
    state: { ...state, holding: false, badSinceMs: null, bestMs },
    event: { type: "no-rep", cue: "hold-ended", reason: `Hold ended at ${formatSeconds(badSinceMs - state.startMs)}. ${reason}` },
  };
}

export const plank: Counter<PlankState> = {
  start: { holding: false, startMs: 0, badSinceMs: null, bestMs: 0 },

  step(state, pose, nowMs) {
    const side = bestSide(pose, JOINTS);
    if (!side) {
      const broken = breakForm(state, nowMs, "Stay side-on so the camera can see you.");
      return { state: broken.state, event: notVisible };
    }

    const length = distance(side.Shoulder, side.Ankle) || 1;
    const tilt = tiltFromFloor(side.Shoulder, side.Ankle);
    const lift = (side.Elbow.y - side.Shoulder.y) / length;
    // Positive when the hips are below the shoulder-ankle line.
    const hips = belowLine(side.Shoulder, side.Ankle, side.Hip) / length;

    if (tilt > MAX_TILT || lift < MIN_LIFT) {
      return breakForm(state, nowMs, "Get into the plank: up on your forearms and toes, body flat.");
    }
    if (angleAt(side.Hip, side.Knee, side.Ankle) < MIN_KNEE) {
      return breakForm(state, nowMs, "Knees off the floor: straighten your legs.");
    }
    if (hips > MAX_SAG) return breakForm(state, nowMs, "Hips too low: lift them.", "lift-hips");
    if (hips < -MAX_PIKE) return breakForm(state, nowMs, "Hips too high: lower them.", "lower-hips");

    // Good form.
    const next = state.holding ? { ...state, badSinceMs: null } : { ...state, holding: true, startMs: nowMs, badSinceMs: null };
    return { state: next, event: none };
  },

  pause(state, nowMs) {
    return breakForm(state, nowMs, "").state;
  },
  score: (state, nowMs) => Math.floor(Math.max(state.bestMs, heldMs(state, nowMs)) / 1000),
  detail(state) {
    if (state.holding) return state.bestMs > 0 ? `Holding. Best so far ${formatSeconds(state.bestMs)}.` : "Holding. Keep the line.";
    if (state.bestMs > 0) return `Best hold ${formatSeconds(state.bestMs)}. Get back in position to try again.`;
    return "The timer starts when your body is in a straight line.";
  },
};
