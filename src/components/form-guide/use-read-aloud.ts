"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LanguageId } from "@/lib/languages/languages";
import type { SceneId } from "./scenes";

export function useReadAloud(scene: SceneId, count: number, language: LanguageId) {
  const player = useRef<HTMLAudioElement | null>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);

  const stop = useCallback(() => {
    const audio = player.current;
    if (!audio) return;
    player.current = null;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    setCurrent(null);
  }, []);

  function play() {
    stop();
    setFailed(false);
    const exercise = scene === "pushups-toes" || scene === "pushups-knees" ? "pushups" : scene;
    // Reuse the element started by the tap for every cue on mobile.
    const audio = new Audio();
    player.current = audio;
    let index = 0;

    function fail() {
      if (player.current !== audio) return;
      stop();
      setFailed(true);
    }

    function next() {
      if (player.current !== audio) return;
      if (index >= count) return stop();
      setCurrent(index);
      audio.src = language === "en" ? `/audio/guides/${exercise}-${index}.mp3?v=sunny-v4` : `/audio/languages/${language}/${exercise}-${index}.mp3`;
      index++;
      audio.play().catch(fail);
    }

    audio.onended = next;
    audio.onerror = fail;
    next();
  }

  useEffect(() => stop, [scene, count, language, stop]);

  return { speaking: current !== null, current, play, stop, failed };
}
