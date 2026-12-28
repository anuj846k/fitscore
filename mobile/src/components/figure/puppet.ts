import { depthAt, LOOP_MS } from "../../../../src/components/form-guide/draw.ts";

/** How far a finger pulls for the whole move, in points. */
const PULL = 110;
/** One rep after a tap. */
const TAP_MS = 900;
/** The pause before the figure moves by itself again. */
const REST_MS = 1600;

type Mode = { type: "loop"; from: number | null } | { type: "held"; to: number } | { type: "back" } | { type: "tap"; from: number } | { type: "wait"; until: number };
export type Beats = [number, number, number];

/** The figure does the exercise in a loop, until people pull it down with a finger or tap it for one rep. */
export function createPuppet() {
  let mode: Mode = { type: "loop", from: null };
  let depth = 0;
  let wasLow = false;

  return {
    pull(dy: number) {
      mode = { type: "held", to: Math.min(1, Math.max(0, dy / PULL)) };
    },
    release() {
      mode = { type: "back" };
    },
    tap(now: number) {
      if (mode.type === "tap") return;
      wasLow = false;
      mode = { type: "tap", from: now };
    },
    /** The next picture. `rep` is true when people made it go down and it is up again. */
    step(now: number, beats: Beats, still = false): { depth: number; rep: boolean } {
      const byHand = mode.type === "held" || mode.type === "back" || mode.type === "tap";
      switch (mode.type) {
        case "loop":
          mode.from ??= now;
          depth = still ? 0 : depthAt(((now - mode.from) % LOOP_MS) / LOOP_MS, beats);
          break;
        case "held":
          depth += (mode.to - depth) * 0.45;
          break;
        case "back":
          depth = depth < 0.02 ? 0 : depth * 0.8;
          if (depth === 0) mode = { type: "wait", until: now + REST_MS };
          break;
        case "tap": {
          const t = (now - mode.from) / TAP_MS;
          depth = t >= 1 ? 0 : depthAt(t, [0, 0.45, 0.55]);
          if (t >= 1) mode = { type: "wait", until: now + REST_MS };
          break;
        }
        case "wait":
          if (now > mode.until) mode = { type: "loop", from: null };
      }
      let rep = false;
      if (byHand && depth > 0.8) wasLow = true;
      else if (byHand && depth < 0.2 && wasLow) {
        wasLow = false;
        rep = true;
      }
      return { depth, rep };
    },
  };
}
