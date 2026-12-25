export type XY = [number, number];
export type Pose = { head: XY; shoulder: XY; elbow: XY; wrist: XY; hip: XY; knee: XY; ankle: XY };

export const INK = "var(--color-ink)";
export const RED = "var(--color-marker-red)";
export const YELLOW = "var(--color-accent)";
export const PAPER = "var(--color-paper)";

/** Floor line of every scene. */
export const FLOOR = 150;
/** One loop of every animation. */
export const LOOP_MS = 2800;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export function mix(a: Pose, b: Pose, k: number): Pose {
  const out = {} as Pose;
  for (const key of Object.keys(a) as (keyof Pose)[]) {
    out[key] = [lerp(a[key][0], b[key][0], k), lerp(a[key][1], b[key][1], k)];
  }
  return out;
}

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

/**
 * How far into the move the body is (0 = start position, 1 = end position) at a point in the loop.
 * `beats` are where the first hold ends, the move ends, and the second hold ends.
 */
export function depthAt(t: number, [holdA, moved, holdB]: [number, number, number]): number {
  if (t < holdA) return 0;
  if (t < moved) return ease((t - holdA) / (moved - holdA));
  if (t < holdB) return 1;
  return 1 - ease((t - holdB) / (1 - holdB));
}

const f = (n: number) => n.toFixed(1);

/** Slightly bowed line, so limbs look drawn by hand and not with a ruler. */
export function limb(a: XY, b: XY, bow = 1.5) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const cx = (a[0] + b[0]) / 2 + (-(b[1] - a[1]) / len) * bow;
  const cy = (a[1] + b[1]) / 2 + ((b[0] - a[0]) / len) * bow;
  return `M${f(a[0])},${f(a[1])} Q${f(cx)},${f(cy)} ${f(b[0])},${f(b[1])}`;
}

export const points = (...xy: XY[]) => xy.map(([x, y]) => `${f(x)},${f(y)}`).join(" ");

/** The point `r` along the line from `from` towards `to`. */
export function toward(from: XY, to: XY, r: number): XY {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  return [from[0] + ((to[0] - from[0]) / len) * r, from[1] + ((to[1] - from[1]) / len) * r];
}

/** Opacity that fades in as `depth` moves past `from` towards `to`. */
export const fadeIn = (depth: number, from: number, to = 1) => Math.min(1, Math.max(0, (depth - from) / (to - from)));
