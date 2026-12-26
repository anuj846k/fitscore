import type { PoseLandmarker } from "@mediapipe/tasks-vision";

/** The small, fast pose model (about 5.8 MB), served with the site so it does not depend on another host. */
const MODEL_URL = "/models/pose_landmarker_lite.task";

/** The wasm files are copied to /public/mediapipe by the postinstall script. */
const WASM_PATH = "/mediapipe";

/** Up to three people, so the person filming can tap the right one in a busy gym. */
export const MAX_PEOPLE = 3;

let cached: Promise<PoseLandmarker> | null = null;

/** Loads the model once and keeps it, so switching exercises does not download it again. */
export function loadPoseModel(): Promise<PoseLandmarker> {
  cached ??= createModel().catch((error) => {
    cached = null;
    throw error;
  });
  return cached;
}

/** Starts the download when a page opens, so the camera starts sooner. If it fails, the camera button tries again. */
export function preloadPoseModel() {
  loadPoseModel().catch(() => {});
}

async function createModel(): Promise<PoseLandmarker> {
  const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
  const vision = await FilesetResolver.forVisionTasks(WASM_PATH);
  const options = (delegate: "GPU" | "CPU") => ({
    baseOptions: { modelAssetPath: MODEL_URL, delegate },
    runningMode: "VIDEO" as const,
    numPoses: MAX_PEOPLE,
  });
  try {
    return await PoseLandmarker.createFromOptions(vision, options("GPU"));
  } catch {
    // Some phones and browsers have no usable GPU path.
    return PoseLandmarker.createFromOptions(vision, options("CPU"));
  }
}
