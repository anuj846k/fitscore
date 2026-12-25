import assert from "node:assert/strict";
import { test } from "node:test";
import { SQUAT_MS, squats } from "../exercises/squats.ts";
import { pose, run } from "./fixtures.ts";

const stand = pose({ Shoulder: [0.55, 0.2], Hip: [0.55, 0.45], Knee: [0.55, 0.65], Ankle: [0.55, 0.85] });
// Thighs level with the floor: knee about 90°.
const bottom = pose({ Shoulder: [0.5, 0.4], Hip: [0.38, 0.62], Knee: [0.58, 0.62], Ankle: [0.58, 0.85] });
// Only a quarter of the way down: knee about 135°.
const quarter = pose({ Shoulder: [0.52, 0.28], Hip: [0.48, 0.52], Knee: [0.6, 0.68], Ankle: [0.56, 0.85] });

test("squats: counts stand, bottom, stand", () => {
  assert.equal(run(squats, [stand, bottom, stand, bottom, stand]).state.count, 2);
});

test("squats: a quarter squat does not count and says to go lower", () => {
  const { state, events } = run(squats, [stand, quarter, stand]);
  assert.equal(state.count, 0);
  assert.match(events[0].type === "no-rep" ? events[0].reason : "", /go lower/);
});

test("squats: the minute starts when coming up from the first squat, and stops the count", () => {
  const times = [0, 1000, 2000, 3000, 2000 + SQUAT_MS, 2100 + SQUAT_MS];
  const { state } = run(squats, [stand, bottom, stand, bottom, stand, bottom], { times });
  assert.equal(state.count, 1);
  assert.equal(state.done, true);
});

test("squats: walking into the picture does not start the clock", () => {
  const walking = pose({ Shoulder: [0.55, 0.2], Hip: [0.55, 0.45], Knee: [0.58, 0.65], Ankle: [0.55, 0.85] });
  const { state } = run(squats, [stand, walking, stand, walking], { times: [0, 1000, 2000, 3000] });
  assert.equal(state.startMs, null);
});

test("squats: standing up with bent hips does not count", () => {
  const bentOver = pose({ Shoulder: [0.75, 0.45], Hip: [0.55, 0.45], Knee: [0.55, 0.65], Ankle: [0.55, 0.85] });
  assert.equal(run(squats, [stand, bottom, bentOver, bottom]).state.count, 0);
});

test("squats: shows the time left", () => {
  const { state } = run(squats, [stand, bottom, stand], { times: [0, 500, 1000] });
  assert.equal(squats.detail(state, 11_000), "0:50 left");
  assert.match(squats.detail(squats.start, 0) ?? "", /60 seconds start when you first stand up/);
});
