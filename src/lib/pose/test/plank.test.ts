import assert from "node:assert/strict";
import { test } from "node:test";
import { GRACE_MS, plank } from "../exercises/plank.ts";
import { pose, run } from "./fixtures.ts";

const good = pose({ Shoulder: [0.7, 0.6], Elbow: [0.7, 0.68], Hip: [0.5, 0.62], Knee: [0.4, 0.63], Ankle: [0.3, 0.64] });
const sag = pose({ Shoulder: [0.7, 0.6], Elbow: [0.7, 0.68], Hip: [0.5, 0.72], Knee: [0.4, 0.68], Ankle: [0.3, 0.64] });
const pike = pose({ Shoulder: [0.7, 0.6], Elbow: [0.7, 0.68], Hip: [0.5, 0.48], Knee: [0.4, 0.56], Ankle: [0.3, 0.64] });
const standing = pose({ Shoulder: [0.5, 0.2], Elbow: [0.5, 0.35], Hip: [0.5, 0.5], Knee: [0.5, 0.7], Ankle: [0.5, 0.9] });
// Lying flat on the floor: straight and flat, but the shoulders are not lifted.
const lying = pose({ Shoulder: [0.7, 0.66], Elbow: [0.68, 0.67], Hip: [0.5, 0.66], Knee: [0.4, 0.66], Ankle: [0.3, 0.66] });

test("plank: times a hold in good form", () => {
  const { state } = run(plank, [good, good, good], { times: [0, 5000, 10_000] });
  assert.equal(plank.score(state, 10_000), 10);
});

test("plank: resting on the knees is not a plank, and ends a hold", () => {
  const kneesDown = pose({ Shoulder: [0.7, 0.6], Elbow: [0.7, 0.68], Hip: [0.5, 0.62], Knee: [0.4, 0.68], Ankle: [0.3, 0.64] });
  assert.equal(plank.score(run(plank, [kneesDown, kneesDown], { times: [0, 5000] }).state, 5000), 0);
  const { state, events } = run(plank, [good, good, kneesDown, kneesDown], { times: [0, 8000, 9000, 9000 + GRACE_MS + 100] });
  assert.equal(plank.score(state, 20_000), 9);
  const last = events.at(-1);
  assert.match(last?.type === "no-rep" ? last.reason : "", /Knees off the floor/);
});

test("plank: a short wobble is forgiven", () => {
  const { state } = run(plank, [good, sag, good], { times: [0, 5000, 5000 + GRACE_MS - 100] });
  assert.equal(state.holding, true);
});

test("plank: the hold ends when the hips stay low, and the time stops where the form broke", () => {
  const { state, events } = run(plank, [good, good, sag, sag], { times: [0, 8000, 9000, 9000 + GRACE_MS + 100] });
  assert.equal(state.holding, false);
  assert.equal(plank.score(state, 20_000), 9);
  const last = events.at(-1);
  assert.match(last?.type === "no-rep" ? last.reason : "", /Hold ended at 0:09\. Hips too low/);
});

test("plank: says when the hips are too high", () => {
  const { events } = run(plank, [good, pike], { times: [0, 1000] });
  assert.match(events[0].type === "warn" ? events[0].reason : "", /too high/);
});

test("plank: standing up is not a plank", () => {
  const { state } = run(plank, [standing, standing], { times: [0, 5000] });
  assert.equal(plank.score(state, 5000), 0);
});

test("plank: lying flat on the floor is not a plank", () => {
  const { state, events } = run(plank, [lying, lying], { times: [0, 5000] });
  assert.equal(plank.score(state, 5000), 0);
  assert.match(events[0].type === "warn" ? events[0].reason : "", /forearms and toes/);
});

test("plank: keeps the best of several holds", () => {
  const frames = [good, sag, sag, good, sag, sag];
  const times = [0, 6000, 7200, 8000, 10_000, 11_200];
  const { state } = run(plank, frames, { times });
  assert.equal(plank.score(state, 20_000), 6);
});

test("plank: walking out of the picture ends the hold after the grace time", () => {
  let { state } = run(plank, [good, good], { times: [0, 8000] });
  state = plank.pause(state, 8500);
  assert.equal(state.holding, true);
  state = plank.pause(state, 8500 + GRACE_MS + 100);
  assert.equal(state.holding, false);
  assert.equal(plank.score(state, 20_000), 8);
});
