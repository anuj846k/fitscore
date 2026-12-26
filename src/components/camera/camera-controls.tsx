"use client";

import type { ReactNode } from "react";
import { toggle } from "@/components/camera/camera-copy";
import type { VideoSource } from "@/components/camera/use-video-source";
import { zoomLabel, type Facing } from "@/lib/camera/lenses";

const otherSide = (facing: Facing): Facing => (facing === "user" ? "environment" : "user");
const sideName: Record<Facing, string> = { user: "front", environment: "back" };

/** Buttons in the column beside the picture. They are only there on a phone held on its side. */
const besidePicture = "hidden min-h-11 w-20 cursor-pointer rounded-2xl px-2 text-sm leading-tight font-semibold full:block";

type ControlsProps = { video: VideoSource; onZoom: (step: number) => void; onDone: () => void };

/** The zoom buttons on the picture. On a phone held on its side, all the camera buttons are in a column beside it. */
export function CameraControls({ video, onZoom, onDone }: ControlsProps) {
  const { lens, facing } = video;
  return (
    <div className="absolute top-3 right-3 flex flex-col items-center gap-2 full:static full:col-start-3 full:row-span-2 full:row-start-1 full:self-center">
      {lens.steps.length > 0 && (
        <div role="group" aria-label="Zoom" className="flex gap-1 rounded-full bg-bg/80 p-1 full:flex-col full:bg-card">
          {lens.steps.map((step) => (
            <button
              key={step}
              type="button"
              aria-pressed={lens.zoom === step}
              onClick={() => onZoom(step)}
              className={`size-11 cursor-pointer rounded-full text-sm font-bold tabular-nums ${lens.zoom === step ? "bg-accent text-on-accent" : "text-text"}`}
            >
              {zoomLabel(step)}
            </button>
          ))}
        </div>
      )}
      {video.source === "camera" && (
        <button type="button" onClick={() => video.startCamera(otherSide(facing))} className={`${besidePicture} bg-raised text-text first-letter:uppercase`}>
          {sideName[otherSide(facing)]} camera
        </button>
      )}
      {lens.next && (
        <button type="button" onClick={() => video.startCamera(facing, lens.next!)} className={`${besidePicture} bg-raised text-text`}>
          Other lens
        </button>
      )}
      <button type="button" onClick={onDone} className={`${besidePicture} bg-accent text-on-accent`}>
        Done
      </button>
    </div>
  );
}

type ButtonsProps = { video: VideoSource; onRestart: () => void; onFull: () => void; children: ReactNode };

/** The camera buttons on the page, while the camera or the recorded video runs. */
export function CameraButtons({ video, onRestart, onFull, children }: ButtonsProps) {
  const { lens, facing } = video;
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={`${toggle(false)} hidden sideways:block`} onClick={onFull}>
        Full screen
      </button>
      {video.source === "camera" ? (
        <button type="button" className={toggle(false)} onClick={() => video.startCamera(otherSide(facing))}>
          Use the {sideName[otherSide(facing)]} camera
        </button>
      ) : (
        <button type="button" className={toggle(false)} onClick={video.playAgain}>
          Play the video again
        </button>
      )}
      {lens.next && (
        <button type="button" className={toggle(false)} onClick={() => video.startCamera(facing, lens.next!)}>
          Use another lens
        </button>
      )}
      <button type="button" className={toggle(false)} onClick={onRestart}>
        Start again
      </button>
      {children}
    </div>
  );
}
