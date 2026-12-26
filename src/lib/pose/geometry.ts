/** One body point. y points down. MediaPipe gives x and y from 0 to 1, whatever the shape of the picture. */
export type Point = { x: number; y: number; visibility?: number };

export type Box = { minX: number; minY: number; maxX: number; maxY: number };

/** MediaPipe Pose landmark numbers that the counters use. */
export const LM = {
  nose: 0,
  mouthLeft: 9,
  mouthRight: 10,
  leftShoulder: 11,
  rightShoulder: 12,
  leftElbow: 13,
  rightElbow: 14,
  leftWrist: 15,
  rightWrist: 16,
  leftHip: 23,
  rightHip: 24,
  leftKnee: 25,
  rightKnee: 26,
  leftAnkle: 27,
  rightAnkle: 28,
} as const;

/** The angle at point b, in degrees, between the lines b-a and b-c. */
export function angleAt(a: Point, b: Point, c: Point): number {
  const abx = a.x - b.x;
  const aby = a.y - b.y;
  const cbx = c.x - b.x;
  const cby = c.y - b.y;
  const lengths = Math.hypot(abx, aby) * Math.hypot(cbx, cby);
  if (lengths === 0) return 0;
  const cos = Math.min(1, Math.max(-1, (abx * cbx + aby * cby) / lengths));
  return (Math.acos(cos) * 180) / Math.PI;
}

/** The box around the points that the model is fairly sure it can see. */
export function boxOf(points: Point[], minVisibility = 0.3): Box | null {
  const seen = points.filter((p) => (p.visibility ?? 1) >= minVisibility);
  if (seen.length === 0) return null;
  return {
    minX: Math.min(...seen.map((p) => p.x)),
    minY: Math.min(...seen.map((p) => p.y)),
    maxX: Math.max(...seen.map((p) => p.x)),
    maxY: Math.max(...seen.map((p) => p.y)),
  };
}

export const centerOf = (box: Box): Point => ({
  x: (box.minX + box.maxX) / 2,
  y: (box.minY + box.maxY) / 2,
});

export const areaOf = (box: Box): number =>
  Math.max(0, box.maxX - box.minX) * Math.max(0, box.maxY - box.minY);

export function contains(box: Box, p: Point, margin = 0): boolean {
  return (
    p.x >= box.minX - margin &&
    p.x <= box.maxX + margin &&
    p.y >= box.minY - margin &&
    p.y <= box.maxY + margin
  );
}

/** How much of box a is covered by box b, from 0 to 1. */
export function coverage(a: Box, b: Box): number {
  const area = areaOf(a);
  if (area === 0) return 0;
  const overlap = areaOf({
    minX: Math.max(a.minX, b.minX),
    minY: Math.max(a.minY, b.minY),
    maxX: Math.min(a.maxX, b.maxX),
    maxY: Math.min(a.maxY, b.maxY),
  });
  return overlap / area;
}

export const distance = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

export type Joint = "Shoulder" | "Elbow" | "Wrist" | "Hip" | "Knee" | "Ankle";

/**
 * Reads the joints from the body side the camera sees best (the far side is often
 * hidden). Returns null when even the best side is not clear enough.
 */
export function bestSide<J extends Joint>(pose: Point[], joints: readonly J[], minVisibility = 0.5): Record<J, Point> | null {
  const read = (side: "left" | "right") =>
    Object.fromEntries(joints.map((j) => [j, pose[LM[`${side}${j}`]]])) as Record<J, Point>;
  const score = (side: Record<J, Point>) => Math.min(...joints.map((j) => side[j]?.visibility ?? 0));
  const left = read("left");
  const right = read("right");
  const best = score(left) >= score(right) ? left : right;
  return score(best) >= minVisibility ? best : null;
}

/** Degrees between the line a-b and the floor: 0 is flat, 90 is upright. */
export function tiltFromFloor(a: Point, b: Point): number {
  return (Math.atan2(Math.abs(b.y - a.y), Math.abs(b.x - a.x)) * 180) / Math.PI;
}

/** Positive when p is below the line a-b (y grows downwards). */
export function belowLine(a: Point, b: Point, p: Point): number {
  const d = { x: b.x - a.x, y: b.y - a.y };
  const len2 = d.x * d.x + d.y * d.y;
  if (len2 === 0) return 0;
  const t = ((p.x - a.x) * d.x + (p.y - a.y) * d.y) / len2;
  return p.y - (a.y + t * d.y);
}
