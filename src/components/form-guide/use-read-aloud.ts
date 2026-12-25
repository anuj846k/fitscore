"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

const noSubscribe = () => () => {};
const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Spoken numbers and symbols read better as words: "90°" becomes "90 degrees". */
const forSpeech = (text: string) => text.replace(/°/g, " degrees");

/** An English voice, if the device has one; otherwise the device's default voice. */
function englishVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang.startsWith("en") && v.localService) ?? voices.find((v) => v.lang.startsWith("en")) ?? null;
}

/**
 * Reads a list of lines aloud with the browser's built-in voice, one after another.
 * `current` is the line being read (for highlighting), or null when silent.
 */
export function useReadAloud(lines: string[]) {
  const supported = useSyncExternalStore(noSubscribe, canSpeak, () => false);
  const [current, setCurrent] = useState<number | null>(null);
  const run = useRef(0);

  const stop = useCallback(() => {
    run.current++;
    if (canSpeak()) window.speechSynthesis.cancel();
    setCurrent(null);
  }, []);

  const play = useCallback(() => {
    if (!canSpeak()) return;
    window.speechSynthesis.cancel();
    const id = ++run.current;
    const voice = englishVoice();
    lines.forEach((line, i) => {
      const u = new SpeechSynthesisUtterance(forSpeech(line));
      if (voice) u.voice = voice;
      u.rate = 0.95;
      u.onstart = () => id === run.current && setCurrent(i);
      u.onend = () => id === run.current && i === lines.length - 1 && setCurrent(null);
      u.onerror = () => id === run.current && setCurrent(null);
      window.speechSynthesis.speak(u);
    });
  }, [lines]);

  // Stop talking when the guide changes (for example toes to knees) or the page closes.
  useEffect(() => stop, [lines, stop]);

  return { supported, speaking: current !== null, current, play, stop };
}
