import { angleAt, bestSide } from "../geometry.ts";
import { formatSeconds, none, notVisible, type Counter, type Step } from "./types.ts";

/** Knees and hips must open this far to count as standing up fully. */
export const STAND_KNEE = 160;
export const STAND_HIP = 155;

type Options = {
  /** Knee angle at the bottom: seated on the chair, or the bottom of a squat. */
  lowKnee: number;
  /** How long the count runs. */
  durationMs: number;
  /** "rise": the clock starts at the first stand from the bottom. Walking into the picture
   *  bends the knees too, so waiting for a real bottom keeps the clock fair.
   *  "move": it starts at the first movement either way. */
  startOn: "rise" | "move";
  /** When time ends, a rise that is at least this far up still counts (chair stand rule), or null. */
  halfUpKnee: number | null;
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
  lastKnee: number;
};

const JOINTS = ["Shoulder", "Hip", "Knee", "Ankle"] as const;

/**
 * Counts timed stand-ups: chair stands (start seated) and squats (start standing).
 * A rep counts on reaching a full stand after being at the bottom.
 */
export function sitStandCounter(o: Options): Counter<SitStandState> {
  const finish = (state: SitStandState): Step<SitStandState> => {
    const halfUp = o.halfUpKnee !== null && state.phase === "rising" && state.lastKnee >= o.halfUpKnee ? 1 : 0;
    return { state: { ...state, count: state.count + halfUp, done: true }, event: { type: "done" }, reading: null };
  };

  return {
    start: { count: 0, phase: "unknown", startMs: null, done: false, lowest: 180, lastKnee: 0 },

    step(state, pose, nowMs) {
      if (state.done) return { state, event: none, reading: null };
      // Time runs even while the person is hidden.
      if (state.startMs !== null && nowMs - state.startMs >= o.durationMs) return finish(state);

      const side = bestSide(pose, JOINTS);
      if (!side) return { state, event: notVisible, reading: null };

      const knee = angleAt(side.Hip, side.Knee, side.Ankle);
      const standing = knee >= STAND_KNEE && angleAt(side.Shoulder, side.Hip, side.Knee) >= STAND_HIP;
      const low = knee <= o.lowKnee;
      const reading = `Knee ${Math.round(knee / 5) * 5}°`;
      const s: SitStandState = { ...state, lastKnee: knee };
      const begin = state.startMs ?? nowMs;

      switch (s.phase) {
        case "unknown":
          return { state: { ...s, phase: low ? "low" : standing ? "high" : "unknown" }, event: none, reading };

        case "high":
          // Going down can also reach the bottom between two frames.
          if (low) return { state: { ...s, phase: "low", startMs: o.startOn === "move" ? begin : s.startMs }, event: none, reading };
          if (knee < STAND_KNEE - 10) {
            return { state: { ...s, phase: "lowering", startMs: o.startOn === "move" ? begin : s.startMs, lowest: knee }, event: none, reading };
          }
          return { state: s, event: none, reading };

        case "lowering":
          if (low) return { state: { ...s, phase: "low" }, event: none, reading };
          if (standing) {
            const half = o.halfDown !== null && s.lowest < STAND_KNEE - 25;
            return { state: { ...s, phase: "high", lowest: 180 }, event: half ? { type: "no-rep", reason: o.halfDown! } : none, reading };
          }
          return { state: { ...s, lowest: Math.min(s.lowest, knee) }, event: none, reading };

        case "low":
          if (knee <= o.lowKnee + 10) return { state: s, event: none, reading };
          // A fast stand can go from the bottom to standing between two frames, so check now.
          s.phase = "rising";
          s.startMs = begin;
        // falls through
        case "rising":
          if (standing) return { state: { ...s, phase: "high", count: s.count + 1, lowest: 180 }, event: { type: "rep" }, reading };
          if (low) return { state: { ...s, phase: "low" }, event: { type: "no-rep", reason: o.halfUp }, reading };
          return { state: s, event: none, reading };
      }
    },

    // A rep that was interrupted does not count; the clock keeps running.
    pause: (state) => (state.done ? state : { ...state, phase: "unknown", lowest: 180 }),
    score: (state) => state.count,
    detail(state, nowMs) {
      if (state.done) return "Time is up.";
      if (state.startMs === null) return `The ${o.durationMs / 1000} seconds start when you first ${o.startOn === "rise" ? "stand up" : "move"}.`;
      return `${formatSeconds(o.durationMs - (nowMs - state.startMs) + 999)} left`;
    },
  };
}
