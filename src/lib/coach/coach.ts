import type { ExerciseEvent } from "../pose/exercises/types.ts";
import { COUNT_EVERY, HOLD_EVERY, LAST_COUNT, LAST_HOLD, USTAD_COUNT_EVERY, type CueId, type LineId } from "./lines.ts";

/** A status must last this long before it is shown, so one bad camera frame does not change the text. */
export const SETTLE_MS = 700;
/** Once shown, a text stays at least this long, so there is time to read it. */
export const STATUS_HOLD_MS = 2000;
export const CORRECTION_HOLD_MS = 4000;
/** Quiet time after any spoken correction, and before the same one is said again. */
export const CUE_GAP_MS = 8000;
export const SAME_CUE_GAP_MS = 20_000;

export type CoachState = {
  text: string;
  isCorrection: boolean;
  /** Only a correction may replace a status text before this time. */
  heldUntilMs: number;
  waiting: { text: string; sinceMs: number } | null;
  lastCueMs: number;
  cueMs: Partial<Record<CueId, number>>;
  lastMilestone: LineId | null;
};

export const startCoach: CoachState = {
  text: "",
  isCorrection: false,
  heldUntilMs: -Infinity,
  waiting: null,
  lastCueMs: -Infinity,
  cueMs: {},
  lastMilestone: null,
};

export type CoachInput = {
  event: ExerciseEvent;
  /** What to show when there is nothing to correct. */
  status: string;
  score: number;
  unit: "reps" | "seconds";
  /** True while the coach is already talking. */
  speaking: boolean;
  countEvery?: number;
  lastCount?: number;
};

/** Puts a correction on the screen now, long enough to read. */
export const showCorrection = (state: CoachState, text: string, nowMs: number): CoachState => ({
  ...state,
  text,
  isCorrection: true,
  heldUntilMs: nowMs + CORRECTION_HOLD_MS,
  waiting: null,
});

/** Decides which text is on the screen. */
function showText(state: CoachState, { event, status }: CoachInput, nowMs: number): CoachState {
  const isCorrection = event.type === "no-rep" || event.type === "warn";
  const text = isCorrection ? event.reason : status;
  const show = (): CoachState =>
    isCorrection ? showCorrection(state, text, nowMs) : { ...state, text, isCorrection, heldUntilMs: nowMs + STATUS_HOLD_MS, waiting: null };

  if (state.text === "" || text === state.text) return isCorrection || state.text === "" ? show() : { ...state, waiting: null };

  const waiting = state.waiting?.text === text ? state.waiting : { text, sinceMs: nowMs };
  // A failed rep is sent once and is certain. Everything else can flicker, so it has to last.
  const settled = event.type === "no-rep" || nowMs - waiting.sinceMs >= SETTLE_MS;
  const free = nowMs >= state.heldUntilMs || (isCorrection && !state.isCorrection);
  return settled && free ? show() : { ...state, waiting };
}

/** One camera frame: the text to show, and the line to say now, or null to stay quiet. */
export function stepCoach(before: CoachState, input: CoachInput, nowMs: number): { state: CoachState; say: LineId | null } {
  const state = showText(before, input, nowMs);
  const { event, score, unit, speaking, countEvery = COUNT_EVERY, lastCount = LAST_COUNT } = input;

  if (event.type === "done") return { state, say: "time-up" };
  const every = unit === "seconds" ? HOLD_EVERY : countEvery;
  const last = unit === "seconds" ? LAST_HOLD : lastCount;
  // A fresh Ustad Ji rep count can interrupt the previous joke in a fast set.
  const urgentCount = unit === "reps" && countEvery === USTAD_COUNT_EVERY;
  if ((!speaking || urgentCount) && score > 0 && score <= last && score % every === 0) {
    const milestone: LineId = unit === "seconds" ? `hold-${score}` : `count-${score}`;
    if (milestone !== state.lastMilestone) return { state: { ...state, lastMilestone: milestone }, say: milestone };
  }

  if (speaking) return { state, say: null };
  if (event.type !== "no-rep" && event.type !== "warn") return { state, say: null };
  const { cue } = event;
  const onScreen = event.type === "no-rep" || state.text === event.reason;
  if (!cue || !onScreen) return { state, say: null };
  if (nowMs - state.lastCueMs < CUE_GAP_MS || nowMs - (state.cueMs[cue] ?? -Infinity) < SAME_CUE_GAP_MS) return { state, say: null };
  return { state: { ...state, lastCueMs: nowMs, cueMs: { ...state.cueMs, [cue]: nowMs } }, say: cue };
}
