import type { Pose } from "@/components/form-guide/draw";
import type { Snapshot } from "@/lib/score/plans";
import { loadFonts, type Fonts } from "./fonts";
import { brand, C, fitSize, H, loadImage, photoInto, poseInto, W, wrap } from "./paint";

/**
 * The shareable card, in the spirit of a Strava photo share: the person's own photo from the
 * camera, their tracked body lines drawn over it as the signature mark, and the result beside it.
 * An upright photo fills the left half; a landscape photo (or the drawn body, when there is no
 * photo) fills the top. 1080 × 1350 is the portrait size Instagram, X and WhatsApp show in full.
 */
export type CardData = {
  score: number;
  rating: string;
  plan: string;
  date: string;
  site: string;
  /** "The Pusher", and the line under it. */
  type: { title: string; line: string } | null;
  lines: { name: string; value: string }[];
  photo: Snapshot | null;
  /** Drawn when there is no photo. */
  pose: Pose;
};

/** Top band layout: picture above, results below. */
async function stacked(ctx: CanvasRenderingContext2D, d: CardData, f: Fonts) {
  const panel = 740;
  if (d.photo) await photoInto(ctx, d.photo, { x: 0, y: 0, w: W, h: panel }, 150);
  else poseInto(ctx, d.pose, { x: 150, y: 190, w: W - 300, h: panel - 260 });

  brand(ctx, 64, 58, f);
  ctx.fillStyle = C.white;
  ctx.font = `700 30px ${f.body}`;
  const top = `${d.plan} round, ${d.date}`;
  ctx.fillText(top, W - 64 - ctx.measureText(top).width, 96);

  ctx.fillStyle = C.black;
  ctx.fillRect(0, panel, W, H - panel);
  let y = panel + 100;
  if (d.type) {
    ctx.fillStyle = C.yellow;
    fitSize(ctx, d.type.title, (s) => `900 ${s}px ${f.display}`, W - 128, 96);
    ctx.fillText(d.type.title, 60, y);
    ctx.fillStyle = C.grey;
    ctx.font = `400 34px ${f.body}`;
    ctx.fillText(d.type.line, 64, y + 54);
    y += 54;
  }
  const scoreY = y + 190;
  ctx.fillStyle = C.white;
  ctx.font = `900 190px ${f.display}`;
  const score = String(d.score);
  ctx.fillText(score, 56, scoreY);
  const sx = 56 + ctx.measureText(score).width + 24;
  ctx.fillStyle = C.grey;
  ctx.font = `900 56px ${f.display}`;
  ctx.fillText("/100", sx, scoreY - 84);
  ctx.fillStyle = C.white;
  ctx.fillText(d.rating, sx, scoreY - 18);

  const cols = d.lines.slice(0, 5);
  const colW = (W - 128) / Math.max(3, cols.length);
  cols.forEach((line, i) => {
    const x = 64 + i * colW;
    ctx.fillStyle = C.grey;
    ctx.font = `700 26px ${f.body}`;
    ctx.fillText(line.name, x, scoreY + 58);
    ctx.fillStyle = C.white;
    ctx.font = `900 52px ${f.display}`;
    ctx.fillText(line.value, x, scoreY + 110);
  });
  footer(ctx, d, f, 64, W - 64);
}

/** Column layout for upright photos: the photo fills the left half, results on the right. */
async function split(ctx: CanvasRenderingContext2D, d: CardData, f: Fonts) {
  const photoW = 540;
  await photoInto(ctx, d.photo!, { x: 0, y: 0, w: photoW, h: H }, 0);
  const x = photoW + 56;
  const width = W - x - 56;

  brand(ctx, x, 58, f);
  ctx.fillStyle = C.grey;
  ctx.font = `700 28px ${f.body}`;
  ctx.fillText(`${d.plan} round, ${d.date}`, x, 160);

  let y = 290;
  if (d.type) {
    ctx.fillStyle = C.yellow;
    fitSize(ctx, d.type.title, (s) => `900 ${s}px ${f.display}`, width, 84);
    ctx.fillText(d.type.title, x - 2, y);
    ctx.fillStyle = C.grey;
    ctx.font = `400 30px ${f.body}`;
    y = wrap(ctx, d.type.line, x, y + 52, width, 40);
  }

  ctx.fillStyle = C.white;
  ctx.font = `900 230px ${f.display}`;
  ctx.fillText(String(d.score), x - 8, y + 210);
  ctx.fillStyle = C.grey;
  ctx.font = `900 50px ${f.display}`;
  ctx.fillText("/100", x, y + 280);
  ctx.fillStyle = C.white;
  ctx.fillText(d.rating, x + 130, y + 280);

  // Results as a list: name on the left, value on the right.
  let ry = y + 380;
  for (const line of d.lines.slice(0, 5)) {
    ctx.fillStyle = C.grey;
    ctx.font = `700 30px ${f.body}`;
    ctx.fillText(line.name, x, ry);
    ctx.fillStyle = C.white;
    ctx.font = `900 46px ${f.display}`;
    ctx.fillText(line.value, x + width - ctx.measureText(line.value).width, ry + 4);
    ry += 66;
  }
  footer(ctx, d, f, x, W - 56);
}

function footer(ctx: CanvasRenderingContext2D, d: CardData, f: Fonts, left: number, right: number) {
  ctx.fillStyle = C.yellow;
  ctx.font = `600 60px ${f.hand}`;
  const challenge = d.score === 100 ? "Match it." : "Beat it.";
  ctx.fillText(challenge, left - 2, H - 44);
  const space = right - left - ctx.measureText(challenge).width - 16;
  ctx.fillStyle = C.grey;
  fitSize(ctx, d.site, (size) => `700 ${size}px ${f.body}`, space, 26);
  ctx.fillText(d.site, right - ctx.measureText(d.site).width, H - 54);
}

export async function drawCard(data: CardData): Promise<HTMLCanvasElement> {
  const fonts = await loadFonts();
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = C.black;
  ctx.fillRect(0, 0, W, H);

  const upright = data.photo ? await loadImage(data.photo.src).then((img) => img.height > img.width) : false;
  await (upright ? split(ctx, data, fonts) : stacked(ctx, data, fonts));
  return canvas;
}

export function toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No image"))), "image/png"));
}
