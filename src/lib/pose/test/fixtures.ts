import { LM, type Joint, type Point } from "../geometry.ts";
import type { Counter, ExerciseEvent } from "../exercises/types.ts";

type XY = [number, number];

/**
 * A pose where only the left side is clearly seen, like a phone filming from the side.
 * `shiftX` moves the whole person, to place several people in one picture.
 */
export function pose(joints: Partial<Record<Joint, XY>>, extra: { mouth?: XY; nose?: XY } = {}, shiftX = 0): Point[] {
  const points: Point[] = Array.from({ length: 33 }, () => ({ x: 0.5 + shiftX, y: 0.5, visibility: 0.1 }));
  const set = (i: number, [x, y]: XY) => (points[i] = { x: x + shiftX, y, visibility: 0.95 });
  for (const [joint, xy] of Object.entries(joints) as [Joint, XY][]) set(LM[`left${joint}`], xy);
  if (extra.mouth) {
    set(LM.mouthLeft, extra.mouth);
    set(LM.mouthRight, extra.mouth);
  }
  if (extra.nose) set(LM.nose, extra.nose);
  return points;
}

/** Runs frames through a counter, 100 ms apart unless times are given. */
export function run<S>(counter: Counter<S>, frames: Point[][], options: { state?: S; times?: number[] } = {}) {
  let state = options.state ?? counter.start;
  const events: ExerciseEvent[] = [];
  frames.forEach((frame, i) => {
    const result = counter.step(state, frame, options.times?.[i] ?? i * 100);
    state = result.state;
    if (result.event.type !== "none") events.push(result.event);
  });
  return { state, events, types: events.map((e) => e.type) };
}
