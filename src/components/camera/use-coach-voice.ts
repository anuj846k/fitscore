"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { clipFolder, coachClipId, isCoachChoice, type CoachChoice, type CoachId } from "@/lib/coach/coaches";
import { COUNT_EVERY, countsFor, USTAD_COUNT_EVERY, linesFor, type LineId } from "@/lib/coach/lines";
import type { LanguageId } from "@/lib/languages/languages";
import type { ExerciseId } from "@/lib/pose/exercises";

const KEY = "fitscore:coach-voice";

/** The coach that the person chose for the exercises. */
export function readChoice(): CoachChoice {
  try {
    const saved = window.localStorage.getItem(KEY) ?? "";
    return isCoachChoice(saved) ? saved : "calm";
  } catch {
    return "calm";
  }
}

export function saveChoice(choice: CoachChoice) {
  try {
    window.localStorage.setItem(KEY, choice);
  } catch {
    // Storage is blocked: the choice lasts for this page only.
  }
}

/**
 * Plays the coach: a soft tick for every rep, and short lines in the chosen coach's voice and the
 * chosen language. The lines were recorded once with Sarvam (scripts/make-coach-audio.mjs and
 * make-language-audio.mjs). They are loaded when the camera starts, so each one plays at once. A
 * line that is not loaded yet is skipped.
 */
export function useCoachVoice(id: ExerciseId, language: LanguageId) {
  const audioRef = useRef<AudioContext | null>(null);
  const clipsRef = useRef(new Map<string, AudioBuffer>());
  const playingRef = useRef<AudioBufferSourceNode | null>(null);
  const loadRef = useRef<AbortController | null>(null);
  const choiceRef = useRef<CoachChoice>("calm");
  const [choice, setChoice] = useState<CoachChoice>("calm");
  const [failed, setFailed] = useState(false);

  const hush = useCallback(() => {
    playingRef.current?.stop();
    playingRef.current = null;
  }, []);

  const load = useCallback(
    async (audio: AudioContext, coach: CoachId) => {
      loadRef.current?.abort();
      const { signal } = (loadRef.current = new AbortController());
      setFailed(false);
      for (const line of linesFor(id, coach === "ustad" ? USTAD_COUNT_EVERY : COUNT_EVERY)) {
        const key = `${clipFolder(coach, language)}/${coachClipId(coach, id, line)}`;
        if (clipsRef.current.has(key)) continue;
        try {
          const res = await fetch(`/audio/${key}.mp3`, { signal });
          if (!res.ok) throw new Error(`Voice ${res.status}`);
          clipsRef.current.set(key, await audio.decodeAudioData(await res.arrayBuffer()));
        } catch {
          // If one line fails the rest will too, so stop here instead of asking 20 more times.
          if (!signal.aborted) setFailed(true);
          return;
        }
      }
    },
    [id, language],
  );

  const apply = useCallback(
    (next: CoachChoice) => {
      choiceRef.current = next;
      setChoice(next);
      hush();
      if (next !== "off" && audioRef.current) void load(audioRef.current, next);
    },
    [hush, load],
  );

  /** Call this inside a tap: phones only allow sound that starts from one. */
  const start = useCallback(() => {
    const audio = (audioRef.current ??= new AudioContext());
    void audio.resume();
    apply(readChoice());
  }, [apply]);

  const choose = useCallback(
    (next: CoachChoice) => {
      saveChoice(next);
      apply(next);
    },
    [apply],
  );

  const say = useCallback(
    (line: LineId) => {
      const audio = audioRef.current;
      const coach = choiceRef.current;
      if (coach === "off" || !audio) return;
      const clip = clipsRef.current.get(`${clipFolder(coach, language)}/${coachClipId(coach, id, line)}`);
      if (!clip) return;
      hush();
      // Phones can pause the sound, for example when people switch apps.
      void audio.resume();
      const source = new AudioBufferSourceNode(audio, { buffer: clip });
      source.onended = () => {
        if (playingRef.current === source) playingRef.current = null;
      };
      source.connect(audio.destination);
      source.start();
      playingRef.current = source;
    },
    [hush, id, language],
  );

  const tick = useCallback(() => {
    const audio = audioRef.current;
    if (choiceRef.current === "off" || !audio) return;
    void audio.resume();
    const now = audio.currentTime;
    const gain = new GainNode(audio);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    const tone = new OscillatorNode(audio, { frequency: 880 });
    tone.connect(gain).connect(audio.destination);
    tone.start(now);
    tone.stop(now + 0.1);
  }, []);

  // Another language was chosen while the camera is on.
  useEffect(() => {
    const coach = choiceRef.current;
    if (audioRef.current && coach !== "off") void load(audioRef.current, coach);
    return hush;
  }, [load, hush]);

  const isSpeaking = useCallback(() => playingRef.current !== null, []);

  useEffect(
    () => () => {
      loadRef.current?.abort();
      void audioRef.current?.close();
      audioRef.current = null;
    },
    [],
  );

  const counts = useCallback(() => countsFor(id, choiceRef.current === "ustad" ? USTAD_COUNT_EVERY : COUNT_EVERY), [id]);

  return { choice, failed, start, choose, say, tick, isSpeaking, counts };
}
