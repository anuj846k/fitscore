import type { Point } from "@/lib/pose/geometry";
import type { Snapshot } from "@/lib/score/plans";

/** A small JPEG of the current frame, with the chosen person's body points. */
export function grabPhoto(video: HTMLVideoElement, pose: Point[]): Snapshot {
  const w = 720;
  const h = Math.round((w * video.videoHeight) / video.videoWidth);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(video, 0, 0, w, h);
  return { src: canvas.toDataURL("image/jpeg", 0.8), pose: pose.map(({ x, y, visibility }) => ({ x, y, visibility })) };
}
