import assert from "node:assert/strict";
import { test } from "node:test";
import { angleAt } from "../geometry.ts";
import { pushups } from "../exercises/pushups.ts";
import { pose, run } from "./fixtures.ts";

const up = pose({ Shoulder: [0.6, 0.5], Elbow: [0.6, 0.6], Wrist: [0.6, 0.7], Hip: [0.4, 0.52], Knee: [0.3, 0.535], Ankle: [0.2, 0.55] });
const down = pose({ Shoulder: [0.6, 0.65], Elbow: [0.52, 0.68], Wrist: [0.6, 0.7], Hip: [0.4, 0.62], Knee: [0.3, 0.6], Ankle: [0.2, 0.58] });
const half = pose({ Shoulder: [0.6, 0.56], Elbow: [0.555, 0.635], Wrist: [0.6, 0.7], Hip: [0.4, 0.56], Knee: [0.3, 0.565], Ankle: [0.2, 0.57] });
const sagging = pose({ Shoulder: [0.6, 0.65], Elbow: [0.52, 0.68], Wrist: [0.6, 0.7], Hip: [0.4, 0.78], Knee: [0.3, 0.7], Ankle: [0.2, 0.58] });
// Knees on the floor and feet raised: the shoulder-hip-knee line is straight, the ankle is not on it.
const kneesDown = pose({ Shoulder: [0.6, 0.65], Elbow: [0.52, 0.68], Wrist: [0.6, 0.7], Hip: [0.45, 0.66], Knee: [0.3, 0.67], Ankle: [0.25, 0.55] });

test("angleAt gives 90 for a right angle and 180 for a straight line", () => {
  assert.equal(Math.round(angleAt({ x: 0, y: 1 }, { x: 0, y: 0 }, { x: 1, y: 0 })), 90);
  assert.equal(Math.round(angleAt({ x: -1, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 })), 180);
});

test("push-ups: counts full reps", () => {
  assert.equal(run(pushups, [up, down, up]).state.count, 1);
  const times = [0, 500, 1000, 1500, 2000, 2500, 3000];
  assert.equal(run(pushups, [up, down, up, down, up, down, up], { times }).state.count, 3);
});

test("push-ups: two reps faster than a human can do them count once", () => {
  assert.equal(run(pushups, [up, down, up, down, up], { times: [0, 100, 200, 300, 400] }).state.count, 1);
});

test("push-ups: lying at the bottom with bent elbows is not a new rep each wobble", () => {
  const bentA = pose({ Shoulder: [0.6, 0.64], Elbow: [0.52, 0.67], Wrist: [0.6, 0.7], Hip: [0.4, 0.66], Knee: [0.3, 0.68], Ankle: [0.2, 0.69] });
  const bentB = pose({ Shoulder: [0.6, 0.645], Elbow: [0.52, 0.67], Wrist: [0.6, 0.7], Hip: [0.4, 0.66], Knee: [0.3, 0.68], Ankle: [0.2, 0.69] });
  const frames = [up, bentA, up, bentA, bentB, bentA, bentB, bentA];
  assert.equal(run(pushups, frames, { times: frames.map((_, i) => i * 500) }).state.count, 1);
});

test("push-ups: lying flat and wobbling is not a rep", () => {
  // Shoulders barely above the hands: the height rule must not turn jitter into reps.
  const flatA = pose({ Shoulder: [0.6, 0.69], Elbow: [0.66, 0.66], Wrist: [0.6, 0.7], Hip: [0.4, 0.7], Knee: [0.3, 0.7], Ankle: [0.2, 0.7] });
  const flatB = pose({ Shoulder: [0.6, 0.695], Elbow: [0.66, 0.66], Wrist: [0.6, 0.7], Hip: [0.4, 0.7], Knee: [0.3, 0.7], Ankle: [0.2, 0.7] });
  assert.equal(run(pushups, [flatA, flatB, flatA, flatB, flatA], { times: [0, 500, 1000, 1500, 2000] }).state.count, 0);
});

test("push-ups: straightening the arms on the floor does not complete a rep", () => {
  const armsOut = pose({ Shoulder: [0.6, 0.67], Elbow: [0.67, 0.68], Wrist: [0.74, 0.69], Hip: [0.4, 0.67], Knee: [0.3, 0.67] });
  const frames = [up, down, armsOut, down, armsOut, down];
  const times = [0, 500, 1000, 1500, 2000, 2500];
  assert.equal(run(pushups, frames, { times }).state.count, 0);
  assert.equal(run(pushups, [...frames, up], { times: [...times, 3000] }).state.count, 1);
  assert.equal(run(pushups, [armsOut, down, up]).state.count, 0);
});

test("push-ups: a half rep does not count and says to go lower", () => {
  const { state, events } = run(pushups, [up, half, up]);
  assert.equal(state.count, 0);
  assert.match(events[0].type === "no-rep" ? events[0].reason : "", /go lower/);
});

test("push-ups: a full rep counts when the camera is at an angle and the elbow only reads about 115°", () => {
  // Shoulders drop to a quarter of their top height, but the elbow looks only partly bent.
  const angledDown = pose({ Shoulder: [0.6, 0.64], Elbow: [0.585, 0.665], Wrist: [0.6, 0.7], Hip: [0.4, 0.62], Knee: [0.3, 0.6], Ankle: [0.2, 0.58] });
  assert.ok(angleAt({ x: 0.6, y: 0.64 }, { x: 0.585, y: 0.665 }, { x: 0.6, y: 0.7 }) > 100);
  assert.equal(run(pushups, [up, angledDown, up]).state.count, 1);
});

test("push-ups: sagging hips do not count", () => {
  const { state, types } = run(pushups, [up, sagging, up]);
  assert.equal(state.count, 0);
  assert.deepEqual(types, ["no-rep"]);
});

test("push-ups: hips left on the floor at the top do not count", () => {
  // Flat and straight at the bottom, but only the chest comes up.
  const chestUp = pose({ Shoulder: [0.6, 0.5], Elbow: [0.6, 0.6], Wrist: [0.6, 0.7], Hip: [0.42, 0.63], Knee: [0.3, 0.66] });
  const { state, events } = run(pushups, [up, down, chestUp]);
  assert.equal(state.count, 0);
  assert.match(events[0].type === "no-rep" ? events[0].reason : "", /straight/);
});

// Standing and talking: the hands move up and down in front of the body.
const armsDown = pose({ Shoulder: [0.5, 0.3], Elbow: [0.5, 0.4], Wrist: [0.5, 0.5], Hip: [0.5, 0.5], Knee: [0.5, 0.65] });
const armsBent = pose({ Shoulder: [0.5, 0.3], Elbow: [0.5, 0.4], Wrist: [0.55, 0.33], Hip: [0.5, 0.5], Knee: [0.5, 0.65] });

test("push-ups: standing and moving the arms is not a rep", () => {
  const frames = [armsDown, armsBent, armsDown, armsBent, armsDown];
  const { state, types } = run(pushups, frames, { times: frames.map((_, i) => i * 500) });
  assert.equal(state.count, 0);
  assert.deepEqual(types, frames.map(() => "warn"));
});

test("push-ups: standing up between sets keeps the count and does not add a rep", () => {
  const frames = [up, down, up, down, armsDown, armsBent, armsDown, up, down, up];
  const { state } = run(pushups, frames, { times: frames.map((_, i) => i * 500) });
  assert.equal(state.count, 2);
});

test("push-ups: one wrong frame from the model does not lose or fail a rep", () => {
  const shouldersBelowHands = pose({ Shoulder: [0.3, 0.72], Elbow: [0.4, 0.7], Wrist: [0.45, 0.7], Hip: [0.4, 0.76], Knee: [0.6, 0.6] });
  const times = [0, 500, 533, 566, 1000];
  assert.equal(run(pushups, [up, down, armsDown, down, up], { times }).state.count, 1);
  assert.equal(run(pushups, [up, down, shouldersBelowHands, down, up], { times }).state.count, 1);
  // The hips are misplaced at the very lowest point.
  const hipsOff = pose({ Shoulder: [0.6, 0.66], Elbow: [0.52, 0.68], Wrist: [0.6, 0.7], Hip: [0.4, 0.78], Knee: [0.3, 0.7] });
  assert.equal(run(pushups, [up, down, hipsOff, down, up], { times }).state.count, 1);
});

test("push-ups: walking the hands in to stand up is not a rep", () => {
  const hipsHigh = pose({ Shoulder: [0.6, 0.5], Elbow: [0.6, 0.6], Wrist: [0.6, 0.7], Hip: [0.45, 0.35], Knee: [0.35, 0.52] });
  assert.deepEqual(run(pushups, [up, down, hipsHigh]).types, []);
});

test("push-ups: a rep that starts at the bottom does not count", () => {
  assert.equal(run(pushups, [down, up]).state.count, 0);
});

test("push-ups: after a pause, a half-done rep does not count", () => {
  const mid = run(pushups, [up, down]).state;
  assert.equal(run(pushups, [up], { state: pushups.pause(mid, 0) }).state.count, 0);
});

test("push-ups: knee push-ups count with no setting", () => {
  assert.equal(run(pushups, [up, kneesDown, up]).state.count, 1);
});

test("push-ups: says when the side cannot be seen", () => {
  const hidden = up.map((p) => ({ ...p, visibility: 0.1 }));
  assert.deepEqual(run(pushups, [hidden]).types, ["not-visible"]);
});
