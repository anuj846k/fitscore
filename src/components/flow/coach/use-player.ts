"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";

/** Plays one base64 MP3 at a time. `playing` is the number of the one that is playing now. */
export function usePlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef("");
  const [playing, setPlaying] = useState<number | null>(null);

  const stop = useCallback(() => {
    audioRef.current?.pause();
    URL.revokeObjectURL(urlRef.current);
    setPlaying(null);
  }, []);

  /** Call this inside a tap. Phones then let the same player talk later, when the answer is ready. */
  const unlock = useCallback(() => {
    stop();
    const audio = (audioRef.current ??= new Audio());
    audio.src = SILENCE;
    audio.play().catch(() => {});
  }, [stop]);

  const play = useCallback(
    (index: number, mp3: string) => {
      stop();
      const audio = (audioRef.current ??= new Audio());
      const bytes = Uint8Array.from(atob(mp3), (c) => c.charCodeAt(0));
      urlRef.current = URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
      audio.src = urlRef.current;
      audio.onended = stop;
      setPlaying(index);
      // The phone can still block the sound. The words and the play button are on the screen.
      audio.play().catch(() => setPlaying(null));
    },
    [stop],
  );

  useEffect(() => stop, [stop]);

  return { playing, play, stop, unlock };
}
