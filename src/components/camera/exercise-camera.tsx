"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { CameraButtons, CameraControls } from "@/components/camera/camera-controls";
import { toggle } from "@/components/camera/camera-copy";
import { CoachPicker } from "@/components/camera/coach-picker";
import { useExerciseSession } from "@/components/camera/use-exercise-session";
import { FormGuide } from "@/components/form-guide/form-guide";
import { pillPrimary } from "@/components/ui";
import type { ExerciseId } from "@/lib/pose/exercises";
import type { PushupStyle } from "@/lib/pose/exercises/pushups";
import type { Snapshot } from "@/lib/score/plans";

type Props = {
  id: ExerciseId;
  /** Called whenever the count (or the held seconds) changes. */
  onScore?: (score: number) => void;
  /** Buttons shown under the score, for example "Save and continue". */
  actions?: ReactNode;
  /** Called with a photo of the person at a counted rep (or during a hold), for the share card. */
  onSnapshot?: (snapshot: Snapshot) => void;
};

/** The camera on the whole screen of a phone held on its side: the count, the picture and the buttons beside each other. */
const fullScreen =
  "full:fixed full:inset-0 full:z-50 full:grid full:aspect-auto full:max-w-none full:grid-cols-[minmax(11rem,1fr)_auto_minmax(5.5rem,1fr)] full:grid-rows-[auto_1fr] full:gap-x-3 full:rounded-none full:border-0 full:bg-bg";
const fullPicture =
  "full:relative full:col-start-2 full:row-span-2 full:row-start-1 full:aspect-(--ratio) full:w-[min(100dvw-18rem,100dvh*var(--ratio))] full:self-center";

/** Live or recorded camera that counts one exercise for one chosen person. */
export function ExerciseCamera({ id, onScore, actions, onSnapshot }: Props) {
  const { info, videoRef, canvasRef, video, voice, shown, detail, message, textLanguage, t, onTap, zoomTo, restart } = useExerciseSession(id, { onScore, onSnapshot });
  const { phase } = video;
  const asideRef = useRef<HTMLElement>(null);
  const [style, setStyle] = useState<PushupStyle>("toes");
  // On a phone held on its side, the camera fills the screen until people tap "Done".
  const [full, setFull] = useState(true);

  /** Back to the page, at the score and the button that saves it. */
  function leaveFull() {
    flushSync(() => setFull(false));
    asideRef.current?.scrollIntoView();
  }

  // The sound has to start inside the tap, or phones block it.
  function startCamera() {
    setFull(true);
    voice.start();
    void video.startCamera(video.facing);
  }

  const fileInput = (
    <label className={`${toggle(false)} inline-flex items-center focus-within:outline-2 focus-within:outline-accent`}>
      Use a recorded video
      <input
        type="file"
        accept="video/*"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            voice.start();
            void video.startFile(file);
          }
          e.target.value = "";
        }}
      />
    </label>
  );

  return (
    <div className="grid gap-4 lg:gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-[auto_1fr]">
      <div
        data-full={full && (phase === "running" || phase === "loading") ? "" : undefined}
        className={`relative mx-auto w-full overflow-hidden rounded-[20px] border border-line bg-card lg:col-start-1 ${phase === "running" ? "aspect-(--ratio) max-w-[calc(70svh*var(--ratio))]" : ""} ${fullScreen}`}
        style={{ "--ratio": video.ratio } as CSSProperties}
      >
        <div
          className={`absolute inset-0 ${fullPicture} ${video.mirrored ? "-scale-x-100" : ""} ${phase === "running" ? "" : "invisible"}`}
        >
          <video ref={videoRef} playsInline muted className="absolute inset-0 h-full w-full" />
          <canvas
            ref={canvasRef}
            onPointerDown={onTap}
            aria-label="Camera picture. Tap a person to choose who is exercising."
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
          />
        </div>
        {phase === "running" && (
          <>
            <p className="pointer-events-none absolute top-3 left-3 rounded-xl bg-bg/80 px-3 py-1 font-display text-6xl font-black text-accent tabular-nums sm:text-7xl full:static full:col-start-1 full:row-start-1 full:text-8xl" aria-hidden="true">
              {shown}
            </p>
            {/* Large enough to read from two metres away. */}
            <p aria-live="polite" lang={textLanguage} className="pointer-events-none absolute inset-x-0 bottom-0 bg-bg/80 px-4 py-3 text-xl leading-tight font-bold text-balance sm:text-3xl full:static full:col-start-1 full:row-start-2 full:text-xl">
              {t(message)}
            </p>
            <CameraControls video={video} onZoom={zoomTo} onDone={leaveFull} />
          </>
        )}
        {phase !== "running" && (
          <div className="relative grid h-full place-items-center p-4 text-center sm:p-6 full:col-span-full full:row-span-full">
            <div className="max-w-[40ch]">
              {phase === "loading" && <p className="text-lg">Starting the camera and the pose model…</p>}
              {phase === "error" && <p className="text-lg text-poor" role="alert">{video.error}</p>}
              {phase === "idle" && <p lang={textLanguage} className="text-base text-muted sm:text-lg">{t(info.setup)}</p>}
              {phase !== "loading" && (
                <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:mt-6">
                  <button type="button" onClick={startCamera} className={pillPrimary}>
                    {phase === "error" ? "Try the camera again" : "Start the camera"}
                  </button>
                  {fileInput}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <aside ref={asideRef} className="flex flex-col gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        {phase === "running" && (
          <div className="rounded-[20px] bg-accent p-5 text-on-accent sm:p-6">
            <p className="font-semibold">{info.name}</p>
            <p className="font-display text-7xl leading-none font-black tabular-nums sm:text-8xl" aria-live="polite">
              {shown}
            </p>
            {detail && <p className="mt-2 text-sm font-semibold">{detail}</p>}
          </div>
        )}

        {actions}

        {phase === "running" && (
          <CoachPicker choice={voice.choice} failed={voice.failed} onChoose={voice.choose} />
        )}

        {id === "pushups" && (
          <fieldset>
            <legend className="font-semibold">Push-up style</legend>
            <p className="mb-2 text-sm text-muted">Both styles are counted. This changes the guide and, later, your rating chart.</p>
            <div className="flex flex-wrap gap-2">
              {(["toes", "knees"] as const).map((s) => (
                <button key={s} type="button" className={toggle(style === s)} aria-pressed={style === s} onClick={() => setStyle(s)}>
                  From the {s}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {phase === "running" && (
          <CameraButtons video={video} onRestart={restart} onFull={() => setFull(true)}>
            {fileInput}
          </CameraButtons>
        )}
      </aside>

      <div className="lg:col-start-1">
        <FormGuide scene={id === "pushups" ? `pushups-${style}` : id} cues={info.cues} />
      </div>
    </div>
  );
}
