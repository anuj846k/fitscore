import { angleAt, bestSide, distance, tiltFromFloor } from "../geometry.ts";
import { none, notVisible, outOfPosition, timeLeft, type Counter, type Step } from "./types.ts";

/** Knees and hips must open this far to count as standing up fully. */
export const STAND_KNEE = 160;
export const STAND_HIP = 155;
/**
 * From the front, the knee angle hides how deep a squat is. So the bottom also counts when the
 * hips come down to this height above the knees (part of the shin length): thighs about level.
 */
export const LEVEL_THIGH = 0.3;
/**
 * The feet must be on the floor under the body: the shins and the whole body are closer to
 * upright than this. Lying, kneeling and push-ups bend and straighten the knees too.
 */
export const MIN_SHIN_TILT = 40;
export const MIN_BODY_TILT = 60;

type Options = {
  /** Knee angle at the bottom of a squat. */
  lowKnee: number;
  /** How long the count runs. */
  durationMs: number;
  /** "rise": the clock starts at the first stand from the bottom. Walking into the picture
   *  bends the knees too, so waiting for a real bottom keeps the clock fair.
   *  "move": it starts at the first movement either way. */
  startOn: "rise" | "move";
  /** Said when someone goes down part of the way and stands again, or null to stay quiet. */
  halfDown: string | null;
  /** Said when someone rises part of the way and goes back down. */
  halfUp: string;
};

export type SitStandState = {
  count: number;
  phase: "unknown" | "low" | "rising" | "high" | "lowering";
  /** Starts at the first movement. */
  startMs: number | null;
  done: boolean;
  /** Lowest knee angle while going down, to spot a half squat. */
  lowest: number;
  /** When the person was first seen off their feet, or null while they are on them. */
  outSinceMs: number | null;
};

const JOINTS = ["Shoulder", "Hip", "Knee", "Ankle"] as const;

/**
 * Counts timed squats (start standing).
 * A rep counts on reaching a full stand after being at the bottom.
 */
export function sitStandCounter(o: Options): Counter<SitStandState> {
  const finish = (state: SitStandState): Step<SitStandState> => ({ state: { ...state, done: true }, event: { type: "done" } });

  // A rep that was interrupted does not count; the clock keeps running.
  const pause = (state: SitStandState): SitStandState => (state.done ? state : { ...state, phase: "unknown", lowest: 180 });

  return {
    start: { count: 0, phase: "unknown", startMs: null, done: false, lowest: 180, outSinceMs: null },

    step(state, pose, nowMs) {
      if (state.done) return { state, event: none };
      // Time runs even while the person is hidden.
      if (state.startMs !== null && nowMs - state.startMs >= o.durationMs) return finish(state);

      const side = bestSide(pose, JOINTS);
      if (!side) return { state, event: notVisible };

      const knee = angleAt(side.Hip, side.Knee, side.Ankle);
      const standing = knee >= STAND_KNEE && angleAt(side.Shoulder, side.Hip, side.Knee) >= STAND_HIP;
      const thigh = (side.Knee.y - side.Hip.y) / (distance(side.Knee, side.Ankle) || 1);
      const low = knee <= o.lowKnee || thigh <= LEVEL_THIGH;
      const onFeet =
        side.Ankle.y > side.Knee.y &&
        tiltFromFloor(side.Knee, side.Ankle) >= MIN_SHIN_TILT &&
        tiltFromFloor(side.Shoulder, side.Ankle) >= MIN_BODY_TILT;
      if (!onFeet) return outOfPosition(state, nowMs, pause, "Stand up, side-on.");
      const s: SitStandState = { ...state, outSinceMs: null };
      const begin = state.startMs ?? nowMs;

      switch (s.phase) {
        case "unknown":
          // A rep starts from standing. Getting up from the floor also passes through the bottom.
          return { state: { ...s, phase: standing ? "high" : "unknown" }, event: none };

        case "high":
          // Going down can also reach the bottom between two frames.
          if (low) return { state: { ...s, phase: "low", startMs: o.startOn === "move" ? begin : s.startMs }, event: none };
          if (knee < STAND_KNEE - 10) {
            return { state: { ...s, phase: "lowering", startMs: o.startOn === "move" ? begin : s.startMs, lowest: knee }, event: none };
          }
          return { state: s, event: none };

        case "lowering":
          if (low) return { state: { ...s, phase: "low" }, event: none };
          if (standing) {
            const half = o.halfDown !== null && s.lowest < STAND_KNEE - 25;
            return { state: { ...s, phase: "high", lowest: 180 }, event: half ? { type: "no-rep", reason: o.halfDown!, cue: "go-lower" } : none };
          }
          return { state: { ...s, lowest: Math.min(s.lowest, knee) }, event: none };

        case "low":
          if (knee <= o.lowKnee + 10 || thigh <= LEVEL_THIGH + 0.1) return { state: s, event: none };
          // A fast stand can go from the bottom to standing between two frames, so check now.
          s.phase = "rising";
          s.startMs = begin;
        // falls through
        case "rising":
          if (standing) return { state: { ...s, phase: "high", count: s.count + 1, lowest: 180 }, event: { type: "rep" } };
          if (low) return { state: { ...s, phase: "low" }, event: { type: "no-rep", reason: o.halfUp, cue: "stand-tall" } };
          return { state: s, event: none };
      }
    },

    pause,
    score: (state) => state.count,
    detail(state, nowMs) {
      if (state.done) return "Time is up.";
      if (state.startMs === null) return `The ${o.durationMs / 1000} seconds start when you first ${o.startOn === "rise" ? "stand up" : "move"}.`;
      return timeLeft(state.startMs, o.durationMs, nowMs);
    },
  };
}
