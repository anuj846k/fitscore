"use client";

import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { loadPoseModel, preloadPoseModel } from "@/components/camera/load-pose-model";
import { nextLens, zoomSteps, type Facing, type ZoomCapabilities } from "@/lib/camera/lenses";

export type Phase = "idle" | "loading" | "running" | "error";
export type Source = "camera" | "file";
export type VideoSource = ReturnType<typeof useVideoSource>;

/** What the open camera can do: the zoom buttons, the zoom now, and another lens on the same side. */
type Lens = { steps: number[]; zoom: number; next: string | null };
const noLens: Lens = { steps: [], zoom: 1, next: null };

async function readLens(track: MediaStreamTrack, facing: Facing): Promise<Lens> {
  const steps = zoomSteps((track.getCapabilities?.() ?? {}) as ZoomCapabilities);
  const { zoom = 1, deviceId } = track.getSettings();
  // With a zoom below 1x, the wide lens is one of the zoom buttons.
  const next = steps[0] < 1 ? null : nextLens(await navigator.mediaDevices.enumerateDevices(), deviceId, facing);
  return { steps, zoom, next };
}

/** Phones film in 4:3. In 16:9 they cut off a part, and less of the body fits. Laptop cameras are 16:9. */
const pictureSize = () => ({ width: { ideal: 1280 }, height: { ideal: matchMedia("(pointer: coarse)").matches ? 960 : 720 } });

/**
 * Runs the <video> from the live camera or from a recorded file, and loads the pose model.
 * `onRestart` is called whenever a new video starts, so the counting can start over.
 */
export function useVideoSource(videoRef: RefObject<HTMLVideoElement | null>, onRestart: () => void) {
  const modelRef = useRef<PoseLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileUrlRef = useRef<string | null>(null);

  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState("");
  /** The person or the phone does not allow the camera. */
  const [blocked, setBlocked] = useState(false);
  const [facing, setFacing] = useState<Facing>("user");
  const [source, setSource] = useState<Source>("camera");
  const [ratio, setRatio] = useState(16 / 9);
  const [lens, setLens] = useState(noLens);
  const [ended, setEnded] = useState(false);

  useEffect(preloadPoseModel, []);

  const release = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (fileUrlRef.current) URL.revokeObjectURL(fileUrlRef.current);
    fileUrlRef.current = null;
  }, []);

  /** Reads the shape of the picture. It changes when the phone is turned. */
  const measure = useCallback(() => {
    const video = videoRef.current;
    if (video) setRatio(video.videoWidth / video.videoHeight || 16 / 9);
  }, [videoRef]);

  const begin = useCallback(
    async (attach: (video: HTMLVideoElement) => Promise<void>, kind: Source, failure: (e: unknown) => string) => {
      setPhase("loading");
      setError("");
      try {
        modelRef.current = await loadPoseModel();
        release();
        setLens(noLens);
        const video = videoRef.current!;
        await attach(video);
        await video.play();
        measure();
        setSource(kind);
        setEnded(false);
        onRestart();
        setPhase("running");
      } catch (e) {
        setError(failure(e));
        setBlocked(e instanceof DOMException && e.name === "NotAllowedError");
        setPhase("error");
      }
    },
    [measure, onRestart, release, videoRef],
  );

  const startCamera = useCallback(
    (which: Facing, lensId?: string) =>
      begin(
        async (video) => {
          if (!navigator.mediaDevices?.getUserMedia) throw new Error("no-camera-api");
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { ...(lensId ? { deviceId: { exact: lensId } } : { facingMode: which }), ...pictureSize() },
            audio: false,
          });
          streamRef.current = stream;
          video.removeAttribute("src");
          video.srcObject = stream;
          setFacing(which);
          // The camera also works without these extra options, so an error here only hides them.
          readLens(stream.getVideoTracks()[0], which).then(setLens, () => {});
        },
        "camera",
        (e) => {
          if (e instanceof Error && e.message === "no-camera-api") {
            return "This browser cannot open the camera here. Open the site in Chrome or Safari, or use a recorded video.";
          }
          if (e instanceof DOMException && e.name === "NotAllowedError") {
            return "The camera is blocked. Allow camera access for this site in your browser settings, then try again.";
          }
          if (e instanceof DOMException && e.name === "NotFoundError") return "No camera was found. You can use a recorded video instead.";
          return "The camera or the pose model could not start. Check your connection and try again.";
        },
      ),
    [begin],
  );

  const startFile = useCallback(
    (file: File) =>
      begin(
        async (video) => {
          const url = URL.createObjectURL(file);
          fileUrlRef.current = url;
          video.srcObject = null;
          video.src = url;
        },
        "file",
        () => "This video could not be played. Try an MP4 or MOV file from your phone.",
      ),
    [begin],
  );

  const zoomTo = useCallback(async (zoom: number) => {
    await streamRef.current?.getVideoTracks()[0]?.applyConstraints({ advanced: [{ zoom } as MediaTrackConstraintSet] });
    setLens((now) => ({ ...now, zoom }));
  }, []);

  const playAgain = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setEnded(false);
    onRestart();
    void video.play();
  }, [onRestart, videoRef]);

  useEffect(() => {
    const video = videoRef.current;
    const onEnded = () => setEnded(true);
    video?.addEventListener("ended", onEnded);
    return () => {
      video?.removeEventListener("ended", onEnded);
      release();
    };
  }, [release, videoRef]);

  // Next.js keeps a page that people leave and shows it again as it was, but the camera and the
  // sound are off by then. So it goes back to the "Start the camera" button, which turns both on.
  useLayoutEffect(() => () => setPhase("idle"), []);

  return {
    modelRef,
    phase,
    error,
    blocked,
    facing,
    source,
    ratio,
    lens,
    ended,
    mirrored: source === "camera" && facing === "user",
    startCamera,
    startFile,
    zoomTo,
    measure,
    playAgain,
  };
}
