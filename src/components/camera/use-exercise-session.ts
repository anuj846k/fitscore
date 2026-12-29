"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { messages } from "@/components/camera/camera-copy";
import { drawPoses } from "@/components/camera/draw-poses";
import { grabPhoto } from "@/components/camera/grab-photo";
import { useCoachVoice } from "@/components/camera/use-coach-voice";
import { useVideoSource } from "@/components/camera/use-video-source";
import { showCorrection, startCoach, stepCoach } from "@/lib/coach/coach";
import { useLanguage } from "@/lib/languages/use-language";
import { EXERCISES, type ExerciseId } from "@/lib/pose/exercises";
import { formatSeconds } from "@/lib/pose/exercises/types";
import type { Point } from "@/lib/pose/geometry";
import { chooseAt, reframeSession, startSession, stepSession } from "@/lib/pose/session";
import type { Snapshot } from "@/lib/score/plans";

type Options = {
  /** Called whenever the count (or the held seconds) changes. */
  onScore?: (score: number) => void;
  /** Called with a photo of the person at a counted rep (or during a hold), for the share card. */
  onSnapshot?: (snapshot: Snapshot) => void;
};

/** Counts one exercise for one chosen person, from the live camera or a recorded video, with the coach's voice and words. */
export function useExerciseSession(id: ExerciseId, { onScore, onSnapshot }: Options) {
  const info = EXERCISES[id];
  const { counter } = info;
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Every exercise page starts with nobody chosen, so the right person is picked for each one.
  const sessionRef = useRef(startSession(counter));
  const posesRef = useRef<Point[][]>([]);
  const coachRef = useRef(startCoach);
  const { language, shown: textLanguage, t } = useLanguage();
  const voice = useCoachVoice(id, language);

  const [score, setScore] = useState(0);
  const [detail, setDetail] = useState<string | null>(counter.detail(counter.start, 0));
  const [coachText, setCoachText] = useState("");
  const [done, setDone] = useState(false);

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
        if (onSnapshotRef.current && frame.chosen !== null && (frame.event.type === "rep" || holdMoment)) {
          lastHeld = held;
          onSnapshotRef.current(grabPhoto(el, poses[frame.chosen]));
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

  const shown = info.unit === "seconds" ? formatSeconds(score * 1000) : String(score);
  const message =
    phase !== "running"
      ? "The camera is off."
      : done
        ? `Time is up. Final count: ${score}.`
        : video.ended
          ? `The video ended. Final ${info.unit === "seconds" ? "time" : "count"}: ${shown}.`
          : coachText;

  return { info, videoRef, canvasRef, video, voice, score, shown, detail, message, done, textLanguage, t, onTap, zoomTo, restart };
}
