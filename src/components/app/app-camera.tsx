"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { saveChoice } from "@/components/camera/use-coach-voice";
import { useExerciseSession } from "@/components/camera/use-exercise-session";
import { pillPrimary } from "@/components/ui";
import { readCameraSettings, type CameraSettings } from "@/lib/app/bridge";
import type { ExerciseId } from "@/lib/pose/exercises";
import { formatSeconds } from "@/lib/pose/exercises/types";
import { chooseLanguage } from "@/lib/store";
import { sendToApp } from "./send-to-app";
import { useHash } from "./use-hash";

const roundButton = "grid size-12 cursor-pointer place-items-center rounded-full bg-bg/80 text-text active:scale-95";
const quietPill = "inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-6 text-[15px] font-bold";

/** The camera of the phone app, on the whole screen. The app opens it and gets the count back. */
export function AppCamera({ id }: { id: ExerciseId }) {
  const hash = useHash();
  return hash === null ? null : <Camera id={id} settings={readCameraSettings(hash)} />;
}

function Camera({ id, settings: { target, language, coach } }: { id: ExerciseId; settings: CameraSettings }) {
  const { info, videoRef, canvasRef, video, voice, score, shown, detail, message, done, textLanguage, t, onTap } = useExerciseSession(id, {});
  const { phase } = video;
  const reached = target !== null && score >= target;
  const fill = target === null ? 0 : Math.min(1, score / target);
  const goal = target === null ? "As many as you can" : `of ${info.unit === "seconds" ? formatSeconds(target * 1000) : target}`;

  // People tapped "Use the camera" in the app a moment ago, so it starts without another tap.
  const startRef = useRef(() => {});
  useEffect(() => {
    startRef.current = () => {
      chooseLanguage(language);
      saveChoice(coach);
      voice.start();
      void video.startCamera(video.facing);
    };
  });
  useEffect(() => startRef.current(), []);

  useEffect(() => {
    if (reached) sendToApp({ type: "target" });
  }, [reached]);

  const count = (
    <CountFace name={info.name} shown={shown} goal={reached ? "Target done. Keep going!" : goal} detail={detail} />
  );

  return (
    <main className="fixed inset-0 flex flex-col gap-3 bg-bg p-3 select-none sideways:flex-row">
      <div className="relative grid min-h-0 flex-1 place-items-center [container-type:size]">
        <div
          className={`relative aspect-(--ratio) w-[min(100cqw,100cqh*var(--ratio))] overflow-hidden rounded-3xl ${phase === "running" ? "" : "invisible"}`}
          style={{ "--ratio": video.ratio } as CSSProperties}
        >
          <div className={`absolute inset-0 ${video.mirrored ? "-scale-x-100" : ""}`}>
            <video ref={videoRef} playsInline muted className="absolute inset-0 h-full w-full" />
            <canvas
              ref={canvasRef}
              onPointerDown={onTap}
              aria-label="Camera picture. Tap a person to choose who is exercising."
              className="absolute inset-0 h-full w-full touch-none"
            />
          </div>
          <p aria-live="polite" lang={textLanguage} className="pointer-events-none absolute inset-x-0 bottom-0 bg-bg/80 px-4 py-3 text-xl leading-tight font-bold text-balance empty:hidden">
            {t(message)}
          </p>
        </div>
        {phase !== "running" && (
          <div className="absolute max-w-[32ch] px-4 text-center">
            {phase === "error" ? (
              <>
                <p className="text-lg" role="alert">
                  {video.blocked ? "FitScore may not use the camera yet. Allow it in the settings of your phone, then try again." : "The camera did not start. Try again, or count without it."}
                </p>
                <button type="button" onClick={() => startRef.current()} className={`${pillPrimary} mt-5 w-full`}>
                  Try the camera again
                </button>
                {video.blocked && (
                  <button type="button" onClick={() => sendToApp({ type: "settings" })} className={`${quietPill} mt-2 w-full bg-raised`}>
                    Open the phone settings
                  </button>
                )}
                <button type="button" onClick={() => sendToApp({ type: "byHand" })} className={`${quietPill} mt-2 w-full bg-raised`}>
                  Count without the camera
                </button>
              </>
            ) : (
              <p role="status" className="text-lg font-semibold">Waking up the camera…</p>
            )}
          </div>
        )}
        <div className="absolute inset-x-2 top-2 flex justify-between">
          <button type="button" aria-label="Close the camera" onClick={() => sendToApp({ type: "close" })} className={roundButton}>
            <Icon d="M6 6l12 12M18 6L6 18" />
          </button>
          {phase === "running" && (
            <button type="button" aria-label="Use the other camera" onClick={() => video.startCamera(video.facing === "user" ? "environment" : "user")} className={roundButton}>
              <Icon d="M4 9h11l-3-3M20 15H9l3 3" />
            </button>
          )}
        </div>
      </div>

      <section className="relative h-[34svh] shrink-0 overflow-hidden rounded-3xl bg-card text-accent sideways:h-auto sideways:w-[38vw]">
        {count}
        {/* The same count in black on yellow. It rises like water until the target is reached. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-accent text-on-accent motion-safe:transition-[clip-path] motion-safe:duration-500"
          style={{ clipPath: `inset(${(1 - fill) * 100}% 0 0 0)` }}
        >
          {count}
        </div>
        {score > 0 && (
          <button
            type="button"
            onClick={() => sendToApp({ type: "result", exercise: id, value: score })}
            className={`${quietPill} absolute right-4 bottom-4 ${fill > 0.3 ? "bg-on-accent text-accent" : "bg-accent text-on-accent"}`}
          >
            {done || video.ended ? "See my result" : "Finish"}
          </button>
        )}
      </section>
    </main>
  );
}

function CountFace({ name, shown, goal, detail }: { name: string; shown: string; goal: string; detail: string | null }) {
  return (
    <div className="absolute inset-0 flex flex-col justify-between p-5">
      <p className="text-lg font-bold">{name}</p>
      <p data-testid="count" className="font-display text-[min(20svh,38vw)] leading-[0.8] font-black tracking-[-0.03em] tabular-nums sideways:text-[min(38svh,15vw)]">{shown}</p>
      <div>
        <p className="font-semibold">{goal}</p>
        <p className="min-h-5 text-sm font-semibold tabular-nums">{detail}</p>
      </div>
    </div>
  );
}

function Icon({ d }: { d: string }): ReactNode {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
