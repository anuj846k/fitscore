import { areaOf, boxOf, centerOf, contains, coverage, distance, type Box, type Point } from "./geometry.ts";

/** How far the chosen person's centre may move between two frames (part of the picture width). */
export const MAX_JUMP = 0.15;
/** Frames without a match before we say the person is lost (about half a second at 30 fps). */
export const LOST_AFTER_FRAMES = 15;
/** When another person covers this much of the chosen person, counting stops. */
export const BLOCKED_COVERAGE = 0.35;

export type TrackState = {
  /** Centre of the chosen person in the last frame that matched, or null if nobody is chosen. */
  center: Point | null;
  missedFrames: number;
};

export type TrackResult = {
  state: TrackState;
  /** Index of the chosen person in this frame's poses, or null. */
  index: number | null;
  status: "none" | "tracking" | "searching" | "lost" | "blocked";
};

export const emptyTrack: TrackState = { center: null, missedFrames: 0 };

/** Picks the person whose box holds the tap. If boxes overlap, the smallest box wins (the nearer body part). */
export function pickAt(poses: Point[][], tap: Point, margin = 0.03): number | null {
  let bestIndex: number | null = null;
  let bestArea = Infinity;
  poses.forEach((pose, index) => {
    const box = boxOf(pose);
    if (!box || !contains(box, tap, margin)) return;
    const area = areaOf(box);
    if (area < bestArea) {
      bestArea = area;
      bestIndex = index;
    }
  });
  return bestIndex;
}

/** Starts following the person at the given index. */
export function startTrack(poses: Point[][], index: number): TrackState {
  const box = boxOf(poses[index]);
  return { center: box ? centerOf(box) : null, missedFrames: 0 };
}

/** Finds the chosen person again in a new frame by taking the nearest centre. */
export function follow(state: TrackState, poses: Point[][]): TrackResult {
  if (!state.center) return { state, index: null, status: "none" };

  const boxes = poses.map((pose) => boxOf(pose));
  let index: number | null = null;
  let nearest = MAX_JUMP;
  boxes.forEach((box, i) => {
    if (!box) return;
    const d = distance(centerOf(box), state.center!);
    if (d <= nearest) {
      nearest = d;
      index = i;
    }
  });

  if (index === null) {
    const missedFrames = state.missedFrames + 1;
    if (missedFrames >= LOST_AFTER_FRAMES) {
      return { state: emptyTrack, index: null, status: "lost" };
    }
    return { state: { ...state, missedFrames }, index: null, status: "searching" };
  }

  const box = boxes[index] as Box;
  const next: TrackState = { center: centerOf(box), missedFrames: 0 };
  const blocked = boxes.some((other, i) => i !== index && other && coverage(box, other) >= BLOCKED_COVERAGE);
  return { state: next, index, status: blocked ? "blocked" : "tracking" };
}
