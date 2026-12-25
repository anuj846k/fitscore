"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { linesFor, type LineId } from "@/lib/coach/lines";
import type { ExerciseId } from "@/lib/pose/exercises";

const KEY = "fitscore:coach-voice";

function readOn(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

/**
 * Plays the coach: a soft tick for every rep, and short Sarvam voice lines. The lines are loaded
 * when the camera starts, so each one plays at once. A line that is not loaded yet is skipped.
 */
export function useCoachVoice(id: ExerciseId) {
  const audioRef = useRef<AudioContext | null>(null);
  const clipsRef = useRef(new Map<LineId, AudioBuffer>());
  const playingRef = useRef<AudioBufferSourceNode | null>(null);
  const loadRef = useRef<AbortController | null>(null);
  const onRef = useRef(true);
  const [on, setOn] = useState(true);
  const [failed, setFailed] = useState(false);

  const hush = useCallback(() => {
    playingRef.current?.stop();
    playingRef.current = null;
  }, []);

  const load = useCallback(
    async (audio: AudioContext) => {
      loadRef.current?.abort();
      const { signal } = (loadRef.current = new AbortController());
      setFailed(false);
      for (const line of linesFor(id)) {
        if (clipsRef.current.has(line)) continue;
        try {
          const res = await fetch(`/api/voice/${line}`, { signal });
          if (!res.ok) throw new Error(`Voice ${res.status}`);
          clipsRef.current.set(line, await audio.decodeAudioData(await res.arrayBuffer()));
        } catch {
          // If one line fails the rest will too, so stop here instead of asking 20 more times.
          if (!signal.aborted) setFailed(true);
          return;
        }
      }
    },
    [id],
  );

  /** Call this inside a tap: phones only allow sound that starts from one. */
  const start = useCallback(() => {
    onRef.current = readOn();
    setOn(onRef.current);
    const audio = (audioRef.current ??= new AudioContext());
    void audio.resume();
    if (onRef.current) void load(audio);
  }, [load]);

  const say = useCallback(
    (line: LineId) => {
      const audio = audioRef.current;
      const clip = clipsRef.current.get(line);
      if (!onRef.current || !audio || !clip) return;
      hush();
      const source = new AudioBufferSourceNode(audio, { buffer: clip });
      source.onended = () => {
        if (playingRef.current === source) playingRef.current = null;
      };
      source.connect(audio.destination);
      source.start();
      playingRef.current = source;
    },
    [hush],
  );

  const tick = useCallback(() => {
    const audio = audioRef.current;
    if (!onRef.current || !audio) return;
    const now = audio.currentTime;
    const gain = new GainNode(audio);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    const tone = new OscillatorNode(audio, { frequency: 880 });
    tone.connect(gain).connect(audio.destination);
    tone.start(now);
    tone.stop(now + 0.1);
  }, []);

  const isSpeaking = useCallback(() => playingRef.current !== null, []);

  const toggle = useCallback(() => {
    onRef.current = !onRef.current;
    setOn(onRef.current);
    try {
      window.localStorage.setItem(KEY, onRef.current ? "on" : "off");
    } catch {
      // Storage is blocked: the choice lasts for this page only.
    }
    if (!onRef.current) hush();
    else if (audioRef.current) void load(audioRef.current);
  }, [hush, load]);

  useEffect(
    () => () => {
      loadRef.current?.abort();
      void audioRef.current?.close();
      audioRef.current = null;
    },
    [],
  );

  return { on, failed, start, say, tick, isSpeaking, toggle };
}
