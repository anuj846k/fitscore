"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { CameraButtons, CameraControls } from "@/components/camera/camera-controls";
import { messages, toggle } from "@/components/camera/camera-copy";
import { drawPoses } from "@/components/camera/draw-poses";
import { grabPhoto } from "@/components/camera/grab-photo";
import { CoachPicker } from "@/components/camera/coach-picker";
import { useCoachVoice } from "@/components/camera/use-coach-voice";
import { useVideoSource } from "@/components/camera/use-video-source";
import { FormGuide } from "@/components/form-guide/form-guide";
import { pillPrimary } from "@/components/ui";
import { showCorrection, startCoach, stepCoach } from "@/lib/coach/coach";
import { EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { useLanguage } from "@/lib/languages/use-language";
import type { PushupStyle } from "@/lib/pose/exercises/pushups";
import { formatSeconds } from "@/lib/pose/exercises/types";
import type { Point } from "@/lib/pose/geometry";
import type { Snapshot } from "@/lib/score/plans";
import { chooseAt, reframeSession, startSession, stepSession } from "@/lib/pose/session";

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
  const info = EXERCISES[id];
  const { counter } = info;
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Every exercise page starts with nobody chosen, so the right person is picked for each one.
  const sessionRef = useRef(startSession(counter));
  const posesRef = useRef<Point[][]>([]);
  const coachRef = useRef(startCoach);
  const asideRef = useRef<HTMLElement>(null);
  const { language, shown: textLanguage, t } = useLanguage();
  const voice = useCoachVoice(id, language);

  const [score, setScore] = useState(0);
  const [detail, setDetail] = useState<string | null>(counter.detail(counter.start, 0));
  const [coachText, setCoachText] = useState("");
  const [done, setDone] = useState(false);
  const [style, setStyle] = useState<PushupStyle>("toes");
  // On a phone held on its side, the camera fills the screen until people tap "Done".
  const [full, setFull] = useState(true);

  const restart = useCallback(() => {
    sessionRef.current = startSession(counter);
    coachRef.current = startCoach;
    setScore(0);
    setDone(false);
    setCoachText("");
    setDetail(counter.detail(counter.start, 0));
  }, [counter]);

  const video = useVideoSource(videoRef, restart);

  const onScoreRef = useRef(onScore);
  const onSnapshotRef = useRef(onSnapshot);
  useEffect(() => {
    onScoreRef.current = onScore;
    onSnapshotRef.current = onSnapshot;
  }, [onScore, onSnapshot]);
  useEffect(() => {
    onScoreRef.current?.(score);
  }, [score]);
  const { phase, modelRef, measure } = video;
  const { say, tick: playTick, isSpeaking, counts } = voice;

  // The frame loop: find people, follow the chosen one, count, draw.
  useEffect(() => {
    if (phase !== "running") return;
    let raf = 0;
    let lastTime = -1;
    let lastHeld = -1;

    const tick = () => {
      const el = videoRef.current;
      const canvas = canvasRef.current;
      const model = modelRef.current;
      if (el && canvas && model && el.readyState >= 2 && el.currentTime !== lastTime) {
        lastTime = el.currentTime;
        const nowMs = el.currentTime * 1000;
        // The first frame, or the phone was turned.
        if (canvas.width !== el.videoWidth || canvas.height !== el.videoHeight) {
          canvas.width = el.videoWidth;
          canvas.height = el.videoHeight;
          measure();
          sessionRef.current = reframeSession(sessionRef.current, counter, nowMs);
        }
        // The model needs a clock that only goes forward; the counters use the video's own time.
        const detected = model.detectForVideo(el, performance.now());
        const poses = detected.landmarks as Point[][];
        posesRef.current = poses;
        const frame = stepSession(sessionRef.current, poses, counter, nowMs, el.videoWidth / el.videoHeight);
        sessionRef.current = frame.session;
        drawPoses(canvas.getContext("2d")!, poses, frame.chosen);

        const total = counter.score(frame.session.exercise, nowMs);
        setScore(total);
        setDetail(counter.detail(frame.session.exercise, nowMs));
        if (frame.event.type === "done") setDone(true);
        if (frame.event.type === "rep") playTick();
        const { every, last } = counts();
        const coach = stepCoach(
          coachRef.current,
          { event: frame.event, status: frame.status === "turn" ? info.turn : messages[frame.status], score: total, unit: info.unit, speaking: isSpeaking(), countEvery: every, lastCount: last },
          performance.now(),
        );
        coachRef.current = coach.state;
        setCoachText(coach.state.text);
        if (coach.say) say(coach.say);
        // A photo for the share card: at each counted rep, or every 10 seconds of a hold.
        const held = info.unit === "seconds" ? total : 0;
        const holdMoment = info.unit === "seconds" && frame.status === "counting" && held % 10 === 5 && held !== lastHeld;
        if (frame.chosen !== null && (frame.event.type === "rep" || holdMoment)) {
          lastHeld = held;
          onSnapshotRef.current?.(grabPhoto(el, poses[frame.chosen]));
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, counter, modelRef, measure, info, say, playTick, isSpeaking, counts]);

  function onTap(e: PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const tap = { x: video.mirrored ? 1 - x : x, y: (e.clientY - rect.top) / rect.height };
    const nowMs = (videoRef.current?.currentTime ?? 0) * 1000;
    const chosen = chooseAt(sessionRef.current, posesRef.current, tap, counter, nowMs);
    if (chosen) sessionRef.current = chosen;
    else {
      coachRef.current = showCorrection(coachRef.current, "Nobody there. Tap on a person.", performance.now());
      setCoachText(coachRef.current.text);
    }
  }

  async function zoomTo(step: number) {
    await video.zoomTo(step);
    sessionRef.current = reframeSession(sessionRef.current, counter, (videoRef.current?.currentTime ?? 0) * 1000);
  }

  /** Back to the page, at the score and the button that saves it. */
  function leaveFull() {
    flushSync(() => setFull(false));
    asideRef.current?.scrollIntoView();
  }

  const shown = info.unit === "seconds" ? formatSeconds(score * 1000) : String(score);
  const message =
    phase !== "running"
      ? "The camera is off."
      : done
        ? `Time is up. Final count: ${score}.`
        : video.ended
          ? `The video ended. Final ${info.unit === "seconds" ? "time" : "count"}: ${shown}.`
          : coachText;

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
