import assert from "node:assert/strict";
import { test } from "node:test";
import { pullups } from "../exercises/pullups.ts";
import { pose, run } from "./fixtures.ts";

const hang = pose({ Wrist: [0.5, 0.1], Elbow: [0.5, 0.2], Shoulder: [0.5, 0.3], Hip: [0.5, 0.6] }, { mouth: [0.55, 0.25] });
const top = pose({ Wrist: [0.5, 0.1], Elbow: [0.42, 0.13], Shoulder: [0.5, 0.16], Hip: [0.5, 0.46] }, { mouth: [0.55, 0.07] });
const middle = pose({ Wrist: [0.5, 0.1], Elbow: [0.43, 0.17], Shoulder: [0.5, 0.24], Hip: [0.5, 0.54] }, { mouth: [0.55, 0.18] });

test("pull-ups: counts hang, chin over bar, hang", () => {
  assert.equal(run(pullups, [hang, middle, top, middle, hang]).state.count, 1);
  assert.equal(run(pullups, [hang, top, hang, top, hang, top], { times: [0, 1000, 2000, 3000, 4000, 5000] }).state.count, 3);
});

test("pull-ups: a pull that does not reach the bar does not count", () => {
  const { state, events } = run(pullups, [hang, middle, hang]);
  assert.equal(state.count, 0);
  assert.match(events[0].type === "no-rep" ? events[0].reason : "", /chin over the bar/);
});

test("pull-ups: half reps from the middle do not count", () => {
  const { state, events } = run(pullups, [hang, top, middle, top], { times: [0, 1000, 2000, 3000] });
  assert.equal(state.count, 1);
  assert.match(events.at(-1)?.type === "no-rep" ? (events.at(-1) as { reason: string }).reason : "", /straighten your arms/);
});

test("pull-ups: two tops closer than a real rep count once", () => {
  const { state } = run(pullups, [hang, top, hang, top], { times: [0, 300, 500, 700] });
  assert.equal(state.count, 1);
});

// Standing on the floor: the body stays, only the hands move.
const armsUp = pose({ Wrist: [0.5, 0.1], Elbow: [0.5, 0.2], Shoulder: [0.5, 0.3], Hip: [0.5, 0.6] }, { mouth: [0.55, 0.22] });
const handsAtShoulders = pose({ Wrist: [0.5, 0.27], Elbow: [0.45, 0.4], Shoulder: [0.5, 0.3], Hip: [0.5, 0.6] }, { mouth: [0.55, 0.22] });
const handsDown = pose({ Wrist: [0.5, 0.5], Elbow: [0.5, 0.4], Shoulder: [0.5, 0.3], Hip: [0.5, 0.6] }, { mouth: [0.55, 0.22] });

test("pull-ups: raising and lowering the arms is not a pull-up", () => {
  const cycle = [armsUp, armsUp, ...Array.from({ length: 20 }, () => handsAtShoulders)];
  assert.deepEqual(run(pullups, [...cycle, ...cycle, ...cycle]).types, []);
});

test("pull-ups: talking with the hands after a set keeps the count", () => {
  const frames = [hang, top, hang, ...Array.from({ length: 10 }, () => handsDown), ...Array.from({ length: 20 }, () => handsAtShoulders)];
  assert.equal(run(pullups, frames).state.count, 1);
});

test("pull-ups: pulling the chest up to the bar is still a pull-up", () => {
  const chestToBar = pose({ Wrist: [0.5, 0.1], Elbow: [0.42, 0.16], Shoulder: [0.5, 0.09], Hip: [0.5, 0.39] }, { mouth: [0.55, 0.02] });
  const frames = [hang, top, chestToBar, chestToBar, chestToBar, chestToBar, top, hang, top];
  const { state, types } = run(pullups, frames, { times: frames.map((_, i) => i * 200) });
  assert.equal(state.count, 2);
  assert.deepEqual(types, ["rep", "rep"]);
});

test("pull-ups: one wrong frame from the model does not lose a rep", () => {
  assert.equal(run(pullups, [hang, handsDown, middle, top], { times: [0, 33, 500, 1000] }).state.count, 1);
});

test("pull-ups: hands below the shoulders asks for a hang", () => {
  const wrong = pose({ Wrist: [0.5, 0.5], Elbow: [0.5, 0.4], Shoulder: [0.5, 0.3], Hip: [0.5, 0.6] }, { mouth: [0.55, 0.25] });
  const { events } = run(pullups, [wrong]);
  assert.match(events[0].type === "warn" ? events[0].reason : "", /Hang from the bar/);
});

test("pull-ups: holding at the top counts once", () => {
  assert.equal(run(pullups, [hang, top, top, top]).state.count, 1);
});

test("pull-ups: the chin over the bar with long arms (head tilted back) is not the top", () => {
  const tilted = pose({ Wrist: [0.5, 0.1], Elbow: [0.5, 0.2], Shoulder: [0.5, 0.3], Hip: [0.5, 0.6] }, { mouth: [0.55, 0.08] });
  assert.equal(run(pullups, [hang, tilted, hang]).state.count, 0);
});

test("pull-ups: says when the face or arms cannot be seen", () => {
  const noFace = pose({ Wrist: [0.5, 0.1], Elbow: [0.5, 0.2], Shoulder: [0.5, 0.3], Hip: [0.5, 0.6] });
  assert.deepEqual(run(pullups, [noFace]).types, ["not-visible"]);
});
