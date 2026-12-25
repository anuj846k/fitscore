import assert from "node:assert/strict";
import { test } from "node:test";
import { EXERCISE_IDS } from "../pose/exercises/index.ts";
import type { ExerciseEvent } from "../pose/exercises/types.ts";
import { CORRECTION_HOLD_MS, CUE_GAP_MS, SAME_CUE_GAP_MS, SETTLE_MS, startCoach, stepCoach, type CoachInput } from "./coach.ts";
import { coachLine, COACH_IDS } from "./coaches.ts";
import { linesFor, type LineId } from "./lines.ts";

const none: ExerciseEvent = { type: "none" };
const low: ExerciseEvent = { type: "no-rep", reason: "Go lower.", cue: "go-lower" };
const tall: ExerciseEvent = { type: "no-rep", reason: "Stand up fully.", cue: "stand-tall" };
const hips: ExerciseEvent = { type: "warn", reason: "Hips too low.", cue: "lift-hips" };

/** Runs [time, input] frames and returns every text change and every spoken line. */
function play(frames: [number, Partial<CoachInput>][]) {
  let state = startCoach;
  const texts: string[] = [];
  const said: LineId[] = [];
  for (const [ms, input] of frames) {
    const result = stepCoach(state, { event: none, status: "Counting.", score: 0, unit: "reps", speaking: false, ...input }, ms);
    state = result.state;
    if (state.text !== texts.at(-1)) texts.push(state.text);
    if (result.say) said.push(result.say);
  }
  return { texts, said, state };
}

test("a status that flickers for a few frames does not change the text", () => {
  const frames = Array.from({ length: 100 }, (_, i): [number, Partial<CoachInput>] => [i * 100, { status: i % 4 === 3 ? "Turn side-on." : "Counting." }]);
  assert.deepEqual(play(frames).texts, ["Counting."]);
});

test("a status that lasts is shown", () => {
  assert.deepEqual(play([[0, {}], [3000, { status: "Looking for you" }], [3000 + SETTLE_MS, { status: "Looking for you" }]]).texts, ["Counting.", "Looking for you"]);
});

test("a correction is shown at once and stays long enough to read", () => {
  const { texts } = play([[0, {}], [100, { event: low }], [200, {}], [CORRECTION_HOLD_MS, {}], [CORRECTION_HOLD_MS + 100, {}]]);
  assert.deepEqual(texts, ["Counting.", "Go lower.", "Counting."]);
  assert.deepEqual(play([[0, {}], [100, { event: low }], [1500, { event: tall }], [3000, {}]]).texts, ["Counting.", "Go lower."]);
});

test("reps are called out in fives, once each", () => {
  const frames = Array.from({ length: 11 }, (_, i): [number, Partial<CoachInput>][] => [[i * 1000, { score: i }], [i * 1000 + 500, { score: i }]]).flat();
  assert.deepEqual(play(frames).said, ["count-5", "count-10"]);
});

test("holds are called out every 30 seconds, once each", () => {
  const frames = Array.from({ length: 62 }, (_, i): [number, Partial<CoachInput>] => [i * 1000, { score: i, unit: "seconds" }]);
  assert.deepEqual(play(frames).said, ["hold-30", "hold-60"]);
});

test("the same correction is not repeated on every bad rep", () => {
  const frames = Array.from({ length: 10 }, (_, i): [number, Partial<CoachInput>] => [i * 2000, { event: low }]);
  assert.deepEqual(play(frames).said, ["go-lower"]);
  assert.deepEqual(play([...frames, [SAME_CUE_GAP_MS, { event: low }]]).said, ["go-lower", "go-lower"]);
});

test("two different corrections are kept apart", () => {
  assert.deepEqual(play([[0, { event: low }], [1000, { event: tall }], [CUE_GAP_MS, { event: tall }]]).said, ["go-lower", "stand-tall"]);
});

test("a short wobble in a hold is not mentioned, a lasting one is", () => {
  assert.deepEqual(play([[0, {}], [100, { event: hips }], [200, {}]]).said, []);
  assert.deepEqual(play([[0, {}], [100, { event: hips }], [100 + SETTLE_MS, { event: hips }]]).said, ["lift-hips"]);
});

test("the coach does not talk over itself, except when time is up", () => {
  assert.deepEqual(play([[0, { event: low, speaking: true }]]).said, []);
  assert.deepEqual(play([[0, { event: { type: "done" }, speaking: true }]]).said, ["time-up"]);
});

test("every line an exercise can use has text for every coach, and nothing else does", () => {
  for (const coach of COACH_IDS) for (const id of EXERCISE_IDS) for (const line of linesFor(id)) assert.ok(coachLine(coach, line), `${coach} ${line}`);
  assert.equal(coachLine("calm", "hold-90")?.text, "1 minute 30.");
  assert.equal(coachLine("ustad", "count-5")?.text, "पाँच! शाबाश!");
  assert.equal(coachLine("ustad", "count-100")?.text, "सौ! बहुत बढ़िया, पुत्तर!");
  assert.equal(coachLine("ustad", "hold-60")?.language, "hi-IN");
  for (const bad of ["count-7", "count-105", "hold-45", "hello", "constructor", "__proto__"]) assert.equal(coachLine("ustad", bad), undefined);
  for (const bad of ["toString", "milkha", ""]) assert.equal(coachLine(bad, "count-5"), undefined);
});
