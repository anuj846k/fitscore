import type { CueId } from "../../coach/lines.ts";
import type { Point } from "../geometry.ts";

export type ExerciseEvent =
  | { type: "none" }
  | { type: "rep" }
  /** A try that did not count, or a hold that ended: the reason to show, and what the coach says. */
  | { type: "no-rep"; reason: string; cue: CueId }
  /** A form problem while holding a position. It is sent on every frame while it lasts. */
  | { type: "warn"; reason: string; cue: CueId | null }
  /** The joints this exercise needs cannot be seen. */
  | { type: "not-visible" }
  /** The time limit is over. */
  | { type: "done" };

export type Step<S> = {
  state: S;
  event: ExerciseEvent;
};

/**
 * Counts one exercise from the body points of the chosen person.
 * `nowMs` is the time of the frame (video time), so recorded videos give the same result every time.
 */
export interface Counter<S> {
  start: S;
  step(state: S, pose: Point[], nowMs: number): Step<S>;
  /** The person was lost or blocked: a half-done rep must not count. */
  pause(state: S, nowMs: number): S;
  /** Reps, or whole seconds for a hold. */
  score(state: S, nowMs: number): number;
  /** A short line under the score, for example the time left. */
  detail(state: S, nowMs: number): string | null;
}

export const none = { type: "none" } as const;
export const notVisible = { type: "not-visible" } as const;

export const formatSeconds = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
