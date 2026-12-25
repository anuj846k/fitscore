import { BONES } from "@/components/camera/draw-poses";
import type { Pose } from "@/components/form-guide/draw";
import { LM, type Point } from "@/lib/pose/geometry";
import type { Snapshot } from "@/lib/score/plans";

export const W = 1080;
export const H = 1350;
// Contrast on black (#111): white 18:1, yellow 15:1, grey 7.5:1.
export const C = { black: "#111111", white: "#F5F5F5", yellow: "#F6EA5C", grey: "#A3A3A3", floor: "#2A2A2A" };

export type Fonts = { display: string; body: string; hand: string };
export type Box = { x: number; y: number; w: number; h: number };

function family(variable: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return value || fallback;
}

/** The page fonts have generated names; canvas text uses only fonts that are already loaded. */
export async function loadFonts(): Promise<Fonts> {
  const fonts = {
    display: family("--font-gabarito", "system-ui, sans-serif"),
    body: family("--font-atkinson", "system-ui, sans-serif"),
    hand: family("--font-caveat", "cursive"),
  };
  await Promise.all(
    [`900 100px ${fonts.display}`, `700 40px ${fonts.body}`, `400 40px ${fonts.body}`, `600 60px ${fonts.hand}`].map((f) => document.fonts.load(f)),
  );
  return fonts;
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

const seen = (p: Point | undefined) => !!p && (p.visibility ?? 1) >= 0.5;

/** The body lines in the camera-tracking style: yellow lines, dark joints with a yellow ring. */
export function skeleton(ctx: CanvasRenderingContext2D, points: Point[], map: (p: Point) => [number, number], width: number, head: boolean) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = width;
  for (const [a, b] of BONES) {
    if (!seen(points[a]) || !seen(points[b])) continue;
    ctx.beginPath();
    ctx.moveTo(...map(points[a]));
    ctx.lineTo(...map(points[b]));
    ctx.stroke();
  }
  ctx.lineWidth = width * 0.7;
  for (const i of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) {
    if (!seen(points[i])) continue;
    ctx.fillStyle = C.black;
    ctx.beginPath();
    ctx.arc(...map(points[i]), width * 1.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  if (head && seen(points[LM.nose])) {
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(...map(points[LM.nose]), width * 3.4, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/**
 * Draws the photo so it fills the box with no empty edge, zoomed towards the body when the
 * body is small, and keeps the body inside. Then the tracked body lines go on top.
 */
export async function photoInto(ctx: CanvasRenderingContext2D, shot: Snapshot, box: Box, padTop: number) {
  const img = await loadImage(shot.src);
  const body = shot.pose.filter(seen);
  const xs = body.map((p) => p.x * img.width);
  const ys = body.map((p) => p.y * img.height);
  const bw = body.length ? Math.max(...xs) - Math.min(...xs) : img.width;
  const bh = body.length ? Math.max(...ys) - Math.min(...ys) : img.height;
  const cx = body.length ? (Math.max(...xs) + Math.min(...xs)) / 2 : img.width / 2;
  const cy = body.length ? (Math.max(...ys) + Math.min(...ys)) / 2 : img.height / 2;

  const cover = Math.max(box.w / img.width, box.h / img.height);
  const fitBody = Math.min(box.w / (bw * 1.25), (box.h - padTop) / (bh * 1.35));
  const scale = Math.max(cover, Math.min(fitBody, cover * 2.5));
  const w = img.width * scale;
  const h = img.height * scale;
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const x = clamp(box.x + box.w / 2 - cx * scale, box.x + box.w - w, box.x);
  let y = box.y + padTop + (box.h - padTop) / 2 - cy * scale;
  // Keep the head in view: the top of the head is above the highest body point.
  const top = body.length ? Math.min(...ys) - bh * 0.18 : 0;
  if (y + top * scale < box.y + padTop + 24) y = box.y + padTop + 24 - top * scale;
  y = clamp(y, box.y + box.h - h, box.y);

  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  ctx.drawImage(img, x, y, w, h);
  // A flat dark layer so the lines and text read on any photo.
  ctx.fillStyle = "rgba(17,17,17,0.3)";
  ctx.fillRect(box.x, box.y, box.w, box.h);
  skeleton(ctx, shot.pose, (p) => [x + p.x * w, y + p.y * h], 9, false);
  ctx.restore();
  return img;
}

/** Without a photo: the drawn body of the strongest exercise, centred in the box, with a floor. */
export function poseInto(ctx: CanvasRenderingContext2D, pose: Pose, box: Box) {
  const points: Point[] = Array.from({ length: 33 }, () => ({ x: 0, y: 0, visibility: 0 }));
  const set = (i: number, [x, y]: [number, number]) => (points[i] = { x, y, visibility: 1 });
  set(LM.nose, pose.head);
  set(LM.leftShoulder, pose.shoulder);
  set(LM.leftElbow, pose.elbow);
  set(LM.leftWrist, pose.wrist);
  set(LM.leftHip, pose.hip);
  set(LM.leftKnee, pose.knee);
  set(LM.leftAnkle, pose.ankle);
  const all = Object.values(pose);
  const minX = Math.min(...all.map((p) => p[0])) - 14;
  const maxX = Math.max(...all.map((p) => p[0])) + 14;
  const minY = Math.min(...all.map((p) => p[1])) - 14;
  const maxY = Math.max(...all.map((p) => p[1])) + 14;
  const s = Math.min(box.w / (maxX - minX), box.h / (maxY - minY));
  const ox = box.x + (box.w - (maxX - minX) * s) / 2;
  const oy = box.y + (box.h - (maxY - minY) * s) / 2;
  const floor = oy + (maxY - minY) * s - 10;
  ctx.strokeStyle = C.floor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(box.x, floor);
  ctx.lineTo(box.x + box.w, floor);
  ctx.stroke();
  skeleton(ctx, points, (p) => [ox + (p.x - minX) * s, oy + (p.y - minY) * s], 12, true);
}

/** The yellow mark and the word FitScore. */
export function brand(ctx: CanvasRenderingContext2D, x: number, y: number, f: Fonts) {
  ctx.fillStyle = C.yellow;
  ctx.beginPath();
  ctx.roundRect(x, y, 52, 52, 13);
  ctx.fill();
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x + 26, y + 38, 15, Math.PI, 0);
  ctx.moveTo(x + 26, y + 38);
  ctx.lineTo(x + 35, y + 27);
  ctx.stroke();
  ctx.fillStyle = C.white;
  ctx.font = `900 46px ${f.display}`;
  ctx.fillText("FitScore", x + 68, y + 42);
}

/** Largest font size (up to `max`) at which the text fits the width. */
export function fitSize(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, width: number, max: number) {
  let size = max;
  ctx.font = font(size);
  while (size > 20 && ctx.measureText(text).width > width) {
    size -= 2;
    ctx.font = font(size);
  }
  return size;
}

/** Writes text over as many lines as it needs within the width. Returns the y after the last line. */
export function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, lineHeight: number) {
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else line = next;
  }
  if (line) ctx.fillText(line, x, y);
  return y + lineHeight;
}
