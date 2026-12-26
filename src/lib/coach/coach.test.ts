import assert from "node:assert/strict";
import { test } from "node:test";
import { EXERCISE_IDS } from "../pose/exercises/index.ts";
import type { ExerciseEvent } from "../pose/exercises/types.ts";
import { CORRECTION_HOLD_MS, CUE_GAP_MS, SAME_CUE_GAP_MS, SETTLE_MS, startCoach, stepCoach, type CoachInput } from "./coach.ts";
import { coachClipId, coachLine, COACH_IDS, COACHES } from "./coaches.ts";
import { COUNT_EVERY, countsFor, USTAD_COUNT_EVERY, linesFor, type LineId } from "./lines.ts";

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

test("every coach clip is reachable from an exercise and only scripted lines are accepted", () => {
  for (const coach of COACH_IDS) {
    const clips = new Set<string>();
    for (const id of EXERCISE_IDS) {
      for (const line of linesFor(id, coach === "ustad" ? USTAD_COUNT_EVERY : COUNT_EVERY)) {
        const clip = coachClipId(coach, id, line);
        assert.ok(coachLine(coach, clip)?.text, `${coach} ${clip}`);
        clips.add(clip);
      }
    }
    assert.deepEqual(clips, new Set(Object.keys(COACHES[coach].lines)));
  }
  assert.equal(coachLine("calm", "hold-90")?.text, "1 minute 30.");
  assert.equal(coachLine("ustad", "hold-60")?.language, "hi-IN");
  for (const bad of ["count-7", "count-105", "hold-45", "squats-count-7", "hello", "constructor", "__proto__"]) assert.equal(coachLine("ustad", bad), undefined);
  for (const bad of ["toString", "milkha", ""]) assert.equal(coachLine(bad, "count-5"), undefined);
});

test("Ustad Ji opens each exercise with its own banter and always says the count first", () => {
  for (const [reps, number] of [[3, "तीन"], [6, "छह"], [9, "नौ"]] as const) {
    const jokes = new Set<string>();
    for (const id of ["pushups", "squats", "pullups"] as const) {
      const line = `count-${reps}` as const;
      const clip = coachClipId("ustad", id, line);
      const text = coachLine("ustad", clip)?.text;
      assert.ok(text);
      assert.match(text, new RegExp(`^${number}[!।]`));
      jokes.add(text);
      assert.equal(coachLine("calm", coachClipId("calm", id, "count-5"))?.text, "5!");
    }
    assert.equal(jokes.size, 3);
  }
  assert.equal(coachClipId("ustad", "squats", "count-12"), "count-12");
  assert.match(coachLine("ustad", "count-99")!.text, /^निन्यानवे!/);
});

test("high knees are called every 25 lifts by both coaches, with the count first", () => {
  assert.deepEqual(countsFor("highknees", USTAD_COUNT_EVERY), { every: 25, last: 300 });
  const { every, last } = countsFor("highknees");
  const frames = Array.from({ length: 330 }, (_, score): [number, Partial<CoachInput>] => [score * 400, { score, countEvery: every, lastCount: last }]);
  assert.deepEqual(play(frames).said.slice(0, 2), ["count-25", "count-50"]);
  assert.equal(play(frames).said.at(-1), "count-300");
  assert.equal(coachLine("calm", "count-150")?.text, "150!");
  assert.match(coachLine("ustad", coachClipId("ustad", "highknees", "count-200"))!.text, /^दो सौ!/);
});

test("Ustad Ji calls every third rep even when a previous joke is still playing", () => {
  const frames = [3, 3, 4, 6, 7, 9].map((score, i): [number, Partial<CoachInput>] =>
    [i * 500, { score, speaking: true, countEvery: USTAD_COUNT_EVERY }],
  );
  assert.deepEqual(play(frames).said, ["count-3", "count-6", "count-9"]);
});
