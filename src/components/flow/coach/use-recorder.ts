"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MAX_SECONDS = 15;

/** Records a spoken question. It stops by itself after MAX_SECONDS and then calls `onDone`, the same as `finish`. */
export function useRecorder(onDone: (recording: Blob) => void) {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const goneRef = useRef(false);
  const doneRef = useRef(onDone);
  /** Null when it does not record. */
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const recording = secondsLeft !== null;

  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  /** Returns false when there is no microphone, or when the person does not allow it. */
  const start = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const release = () => stream.getTracks().forEach((track) => track.stop());
      if (goneRef.current) {
        release();
        return true;
      }
      const recorder = new MediaRecorder(stream, { audioBitsPerSecond: 32_000 });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        release();
        setSecondsLeft(null);
        // cancel() clears the ref first, so a cancelled question is not sent.
        if (recorderRef.current !== recorder) return;
        recorderRef.current = null;
        doneRef.current(new Blob(chunks, { type: recorder.mimeType }));
      };
      recorder.start();
      recorderRef.current = recorder;
      setSecondsLeft(MAX_SECONDS);
      return true;
    } catch {
      return false;
    }
  }, []);

  const finish = useCallback(() => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }, []);

  const cancel = useCallback(() => {
    const recorder = recorderRef.current;
    recorderRef.current = null;
    if (recorder?.state === "recording") recorder.stop();
  }, []);

  useEffect(() => {
    if (!recording) return;
    const startMs = performance.now();
    const timer = setInterval(() => {
      const left = MAX_SECONDS - Math.floor((performance.now() - startMs) / 1000);
      if (left <= 0) finish();
      // The last tick can come just after the end. It must not start the countdown again.
      else setSecondsLeft((now) => (now === null ? null : left));
    }, 250);
    return () => clearInterval(timer);
  }, [recording, finish]);

  useEffect(() => {
    goneRef.current = false;
    return () => {
      goneRef.current = true;
      cancel();
    };
  }, [cancel]);

  return { secondsLeft, start, finish, cancel };
}
