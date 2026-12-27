"use client";

import { LanguageSelect } from "@/components/language-select";
import { useLanguage } from "@/lib/languages/use-language";
import { SceneDrawing } from "./scene-drawing";
import type { SceneId } from "./scenes";
import { useReadAloud } from "./use-read-aloud";

/** A hand-drawn looping guide to the correct form, with the key points listed under it. */
export function FormGuide({ scene, cues }: { scene: SceneId; cues: string[] }) {
  const { language, shown, t } = useLanguage();
  const voice = useReadAloud(scene, cues.length, language);

  return (
    <figure className="overflow-hidden rounded-[20px] border border-line bg-card">
      <SceneDrawing scene={scene} />
      <figcaption className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold">How to do it</p>
          <div className="flex flex-wrap gap-2">
            <LanguageSelect aria-label="Coach language" className="min-h-11 text-sm" />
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
        </div>
        {voice.failed && (
          <p role="alert" className="mt-2 text-sm text-fair">
            Couldn’t play the recording. Tap “Read it to me” to retry.
          </p>
        )}
        <ol lang={shown} className="mt-2 space-y-1 text-muted">
          {cues.map((cue, i) => (
            <li key={cue} aria-current={voice.current === i ? "step" : undefined} className={`transition-colors duration-200 ${voice.current === i ? "text-text" : ""}`}>
              {t(cue)}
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
