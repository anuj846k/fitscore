import type { Point } from "./geometry.ts";
import type { Counter, ExerciseEvent } from "./exercises/types.ts";
import { emptyTrack, follow, pickAt, startTrack, type TrackState } from "./tracker.ts";

export type SessionStatus =
  | "empty" // nobody in the picture
  | "choose" // more than one person and nobody chosen yet
  | "counting"
  | "turn" // chosen person found, but the joints this exercise needs cannot be seen
  | "searching"
  | "lost"
  | "blocked";

/** `smooth` is the chosen person's body points, averaged over recent frames to calm the jitter. */
export type Session<S> = { track: TrackState; exercise: S; smooth: Point[] | null; smoothMs?: number };

/**
 * How quickly the average follows the body, in ms. It works by time, not by frame, so a slow
 * phone that skips frames still reaches the lowest point of each rep.
 */
export const SMOOTHING_MS = 30;

/**
 * MediaPipe gives x and y from 0 to 1, so a tall or wide picture bends every angle and length.
 * This puts them in the same unit (the picture height). MediaPipe's depth (z) is only a guess and
 * is too noisy for angles, so it is left out.
 */
const inProportion = (pose: Point[], aspect: number): Point[] =>
  pose.map(({ x, y, visibility }) => ({ x: x * aspect, y, visibility }));

function smoothen(previous: Point[] | null, next: Point[], dtMs: number): Point[] {
  if (!previous || dtMs <= 0) return next;
  const share = 1 - Math.exp(-dtMs / SMOOTHING_MS);
  const mixIn = (a: number, b: number) => a + (b - a) * share;
  return next.map((p, i) => {
    const q = previous[i];
    if (!q) return p;
    return { x: mixIn(q.x, p.x), y: mixIn(q.y, p.y), visibility: mixIn(q.visibility ?? 0, p.visibility ?? 0) };
  });
}

export type SessionFrame<S> = {
  session: Session<S>;
  status: SessionStatus;
  /** Index of the chosen person in this frame, for drawing. */
  chosen: number | null;
  event: ExerciseEvent;
};

export const startSession = <S,>(counter: Counter<S>): Session<S> => ({ track: emptyTrack, exercise: counter.start, smooth: null });

/**
 * The picture changed (the phone was turned, or the zoom changed), so the body has a new size and
 * place. The count stays; the person and their position are learned again.
 */
export const reframeSession = <S,>(session: Session<S>, counter: Counter<S>, nowMs: number): Session<S> => ({
  track: emptyTrack,
  exercise: counter.pause(session.exercise, nowMs),
  smooth: null,
});

const quiet = { event: { type: "none" } as const };

/**
 * One camera frame: find the chosen person, then let the exercise counter look at them.
 * `aspect` is the picture's width divided by its height.
 */
export function stepSession<S>(session: Session<S>, poses: Point[][], counter: Counter<S>, nowMs: number, aspect: number): SessionFrame<S> {
  let track = session.track;

  if (!track.center) {
    // With one person in the picture there is nothing to choose.
    if (poses.length !== 1) {
      return { ...quiet, session, chosen: null, status: poses.length === 0 ? "empty" : "choose" };
    }
    track = startTrack(poses, 0);
  }

  const found = follow(track, poses);
  if (found.status === "lost") {
    return { ...quiet, chosen: null, status: "lost", session: { track: found.state, exercise: counter.pause(session.exercise, nowMs), smooth: null } };
  }
  if (found.status === "searching" || found.index === null) {
    return { ...quiet, chosen: null, status: "searching", session: { ...session, track: found.state } };
  }
  if (found.status === "blocked") {
    return {
      ...quiet,
      chosen: found.index,
      status: "blocked",
      session: { track: found.state, exercise: counter.pause(session.exercise, nowMs), smooth: null },
    };
  }

  const smooth = smoothen(session.smooth, inProportion(poses[found.index], aspect), nowMs - (session.smoothMs ?? nowMs));
  const step = counter.step(session.exercise, smooth, nowMs);
  return {
    session: { track: found.state, exercise: step.state, smooth, smoothMs: nowMs },
    status: step.event.type === "not-visible" ? "turn" : "counting",
    chosen: found.index,
    event: step.event,
  };
}

/** The person filming tapped the screen. Returns null when the tap missed everyone. */
export function chooseAt<S>(session: Session<S>, poses: Point[][], tap: Point, counter: Counter<S>, nowMs: number): Session<S> | null {
  const index = pickAt(poses, tap);
  if (index === null) return null;
  return { track: startTrack(poses, index), exercise: counter.pause(session.exercise, nowMs), smooth: null };
}
