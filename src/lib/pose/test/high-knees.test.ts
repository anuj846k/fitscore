import assert from "node:assert/strict";
import { test } from "node:test";
import { FALSE_START_MS, HIGH_KNEES_MS, highKnees } from "../exercises/high-knees.ts";
import { LM, type Point } from "../geometry.ts";
import { run } from "./fixtures.ts";

/** A person facing the camera. The torso is 0.2 long; each knee is given as torso lengths below the hip. */
function front(left: number, right: number, visibility = 0.95): Point[] {
  const points: Point[] = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0.1 }));
  const set = (i: number, x: number, y: number) => (points[i] = { x, y, visibility });
  set(LM.leftShoulder, 0.55, 0.3);
  set(LM.rightShoulder, 0.45, 0.3);
  set(LM.leftHip, 0.53, 0.5);
  set(LM.rightHip, 0.47, 0.5);
  set(LM.leftKnee, 0.53, 0.5 + left * 0.2);
  set(LM.rightKnee, 0.47, 0.5 + right * 0.2);
  return points;
}

const stand = front(0.8, 0.8);
const left = front(0.05, 0.8);
const right = front(0.8, 0.05);
const every = (ms: number, frames: Point[][]) => ({ times: frames.map((_, i) => i * ms) });

test("high knees: counts every lift, left and right", () => {
  const frames = [stand, left, stand, right, stand, left, stand, right, stand];
  assert.equal(run(highKnees, frames, every(250, frames)).state.count, 4);
});

test("high knees: running on the spot counts without a moment on both feet", () => {
  const frames = [left, right, left, right, left, right];
  assert.equal(run(highKnees, frames, every(330, frames)).state.count, 6);
});

test("high knees: holding a knee up counts once, and the same leg twice in a row counts once", () => {
  assert.equal(run(highKnees, [stand, left, left, left, left]).state.count, 1);
  const frames = [stand, left, stand, left, stand, left, stand, right];
  assert.equal(run(highKnees, frames, every(500, frames)).state.count, 2);
});

test("high knees: a half lift does not count and says to lift higher", () => {
  const { state, events } = run(highKnees, [stand, front(0.4, 0.8), stand]);
  assert.equal(state.count, 0);
  assert.deepEqual(events.map((e) => (e.type === "no-rep" ? e.cue : e.type)), ["knees-up"]);
});

test("high knees: a lift that is hard to see from the side asks to face the phone", () => {
  const sideOn = (p: Point[]) => p.map((q, i) => (i === LM.leftShoulder || i === LM.rightShoulder ? { ...q, x: 0.5 } : q));
  const { events } = run(highKnees, [stand, front(0.4, 0.8), stand].map(sideOn));
  assert.match(events[0].type === "no-rep" ? events[0].reason : "", /face the phone/);
});

test("high knees: walking, squatting and lying down are not lifts", () => {
  const walk = [front(0.65, 0.8), front(0.8, 0.65), front(0.65, 0.8), front(0.8, 0.65)];
  assert.deepEqual(run(highKnees, walk).types, []);
  const squat = [stand, front(0.5, 0.45), front(0.05, 0.1), front(0.5, 0.45), stand];
  assert.equal(run(highKnees, squat).state.count, 0);
  const lying = left.map((p) => ({ ...p, x: p.y, y: p.x }));
  assert.deepEqual(run(highKnees, [lying, lying]).types, ["warn", "warn"]);
});

test("high knees: one stray lift does not start the 2 minutes", () => {
  const { state } = run(highKnees, [stand, left, stand, stand], { times: [0, 500, 1000, 1000 + FALSE_START_MS] });
  assert.equal(state.count, 0);
  assert.equal(state.startMs, null);
});

test("high knees: the clock starts with the first lift and stops the count after 2 minutes", () => {
  const times = [0, 5000, 5400, 5000 + HIGH_KNEES_MS, 5300 + HIGH_KNEES_MS];
  const { state, types } = run(highKnees, [stand, left, right, left, right], { times });
  assert.equal(state.count, 2);
  assert.equal(state.done, true);
  assert.deepEqual(types, ["rep", "rep", "done"]);
  assert.equal(highKnees.detail(run(highKnees, [stand, left, right], { times: [0, 0, 400] }).state, 20_000), "1:40 left");
});

test("high knees: asks to face the phone when a knee is hidden", () => {
  assert.deepEqual(run(highKnees, [front(0.05, 0.8, 0.3)]).types, ["not-visible"]);
});
