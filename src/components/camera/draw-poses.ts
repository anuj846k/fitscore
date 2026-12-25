import { boxOf, type Point } from "@/lib/pose/geometry";

/** Body lines between MediaPipe pose points (shoulders, arms, hips, legs). */
export const BONES: [number, number][] = [
  [11, 13], [13, 15], [12, 14], [14, 16], [11, 12], [11, 23],
  [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28],
];

const CHOSEN = "#F6EA5C";
const OTHER = "rgba(245,245,245,0.55)";

/** Draws every person. The chosen person is yellow; the others get a box to tap. */
export function drawPoses(ctx: CanvasRenderingContext2D, poses: Point[][], chosen: number | null) {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  const scale = Math.max(2, width / 320);

  poses.forEach((pose, i) => {
    const isChosen = i === chosen;
    const color = isChosen ? CHOSEN : OTHER;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = (isChosen ? 2 : 1.2) * scale;
    ctx.lineCap = "round";

    for (const [a, b] of BONES) {
      const p = pose[a];
      const q = pose[b];
      if ((p.visibility ?? 1) < 0.5 || (q.visibility ?? 1) < 0.5) continue;
      ctx.beginPath();
      ctx.moveTo(p.x * width, p.y * height);
      ctx.lineTo(q.x * width, q.y * height);
      ctx.stroke();
    }

    for (const index of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) {
      const p = pose[index];
      if ((p.visibility ?? 1) < 0.5) continue;
      ctx.beginPath();
      ctx.arc(p.x * width, p.y * height, (isChosen ? 3 : 2) * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!isChosen) {
      const box = boxOf(pose);
      if (!box) return;
      ctx.setLineDash([4 * scale, 4 * scale]);
      ctx.lineWidth = scale;
      ctx.strokeRect(box.minX * width, box.minY * height, (box.maxX - box.minX) * width, (box.maxY - box.minY) * height);
      ctx.setLineDash([]);
    }
  });
}
