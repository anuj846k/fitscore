"use client";

import { useEffect, useState } from "react";
import { depthAt, LOOP_MS } from "./draw";
import { SCENES, type SceneId } from "./scenes";
import { useReadAloud } from "./use-read-aloud";

/** Loops the scene. With reduced motion, it shows one still position with the form notes. */
function useDepth(beats: [number, number, number], still: number): number {
  const [depth, setDepth] = useState(0);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setDepth(depthAt(((now - start) % LOOP_MS) / LOOP_MS, beats));
      raf = requestAnimationFrame(tick);
    };
    const apply = () => {
      cancelAnimationFrame(raf);
      if (media.matches) setDepth(still);
      else raf = requestAnimationFrame(tick);
    };
    apply();
    media.addEventListener("change", apply);
    return () => {
      cancelAnimationFrame(raf);
      media.removeEventListener("change", apply);
    };
  }, [beats, still]);
  return depth;
}

/** A hand-drawn looping guide to the correct form, with the key points listed under it. */
export function FormGuide({ scene, cues }: { scene: SceneId; cues: string[] }) {
  const { viewBox, beats, label, render, still = 1 } = SCENES[scene];
  const depth = useDepth(beats, still);
  const voice = useReadAloud(scene, cues.length);

  return (
    <figure className="overflow-hidden rounded-[20px] border border-line bg-card">
      <div className="bg-paper bg-[linear-gradient(rgba(76,90,105,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(76,90,105,.06)_1px,transparent_1px)] bg-[size:24px_24px]">
        <svg viewBox={viewBox} className="mx-auto max-h-[340px] w-full" role="img" aria-label={`Hand-drawn animation of ${label}`}>
          <defs>
            {/* A fixed wobble that makes the lines look drawn with a pen. */}
            <filter id="pen">
              <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" />
              <feDisplacementMap in="SourceGraphic" scale="1.8" />
            </filter>
          </defs>
          <g filter="url(#pen)">{render(depth)}</g>
        </svg>
      </div>
      <figcaption className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold">How to do it</p>
          <button
            type="button"
            onClick={voice.speaking ? voice.stop : voice.play}
            aria-pressed={voice.speaking}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-raised px-4 text-sm font-semibold transition-colors hover:bg-line"
          >
            <SpeakerIcon on={voice.speaking} />
            {voice.speaking ? "Stop" : "Read it to me"}
          </button>
        </div>
        {voice.failed && (
          <p role="alert" className="mt-2 text-sm text-fair">
            Couldn’t play the recording. Tap “Read it to me” to retry.
          </p>
        )}
        <ol className="mt-2 space-y-1 text-muted">
          {cues.map((cue, i) => (
            <li key={cue} aria-current={voice.current === i ? "step" : undefined} className={`transition-colors duration-200 ${voice.current === i ? "text-text" : ""}`}>
              {cue}
            </li>
          ))}
        </ol>
      </figcaption>
    </figure>
  );
}

function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H3v6h3l5 4z" />
      {on ? <path d="M17 9l4 6M21 9l-4 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />}
    </svg>
  );
}
