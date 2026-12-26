import assert from "node:assert/strict";
import { test } from "node:test";
import { pushups } from "../exercises/pushups.ts";
import { chooseAt, reframeSession, startSession, stepSession } from "../session.ts";
import { emptyTrack, follow, LOST_AFTER_FRAMES, pickAt, startTrack } from "../tracker.ts";
import { pose } from "./fixtures.ts";

const up = pose({ Shoulder: [0.6, 0.5], Elbow: [0.6, 0.6], Wrist: [0.6, 0.7], Hip: [0.4, 0.52], Knee: [0.3, 0.535], Ankle: [0.2, 0.55] });
const left = pose({ Shoulder: [0.3, 0.5], Elbow: [0.3, 0.6], Wrist: [0.3, 0.7], Hip: [0.2, 0.52], Knee: [0.15, 0.53], Ankle: [0.1, 0.55] });
const right = pose({ Shoulder: [0.9, 0.5], Elbow: [0.9, 0.6], Wrist: [0.9, 0.7], Hip: [0.8, 0.52], Knee: [0.75, 0.53], Ankle: [0.7, 0.55] });
const down = pose({ Shoulder: [0.6, 0.65], Elbow: [0.52, 0.68], Wrist: [0.6, 0.7], Hip: [0.4, 0.62], Knee: [0.3, 0.6], Ankle: [0.2, 0.58] });

test("a tap picks the person under the finger", () => {
  assert.equal(pickAt([left, right], { x: 0.85, y: 0.6 }), 1);
  assert.equal(pickAt([left, right], { x: 0.2, y: 0.6 }), 0);
  assert.equal(pickAt([left, right], { x: 0.5, y: 0.1 }), null);
});

test("follows the chosen person when the order of people changes", () => {
  const result = follow(startTrack([left, right], 1), [right, left]);
  assert.equal(result.index, 0);
  assert.equal(result.status, "tracking");
});

test("says the person is lost after they leave the picture for a while", () => {
  let state = startTrack([up], 0);
  let status = "";
  for (let i = 0; i < LOST_AFTER_FRAMES; i++) ({ state, status } = follow(state, []));
  assert.equal(status, "lost");
  assert.deepEqual(state, emptyTrack);
});

test("says the person is blocked when someone stands in front", () => {
  assert.equal(follow(startTrack([up], 0), [up, up]).status, "blocked");
});

test("session: auto-chooses the only person and counts their reps", () => {
  let session = startSession(pushups);
  // Each position is held for a few frames, as in a real video (the points are smoothed).
  [up, up, up, down, down, down, up, up, up].forEach((frame, i) => (session = stepSession(session, [frame], pushups, i * 100, 1).session));
  assert.equal(session.exercise.count, 1);
});

test("session: a tall phone video and a wide one give the same count", () => {
  // The same body, filmed in pictures of different shapes: MediaPipe squeezes x into 0 to 1.
  const frames = [up, up, up, down, down, down, up, up, up];
  for (const aspect of [9 / 16, 1, 16 / 9]) {
    let session = startSession(pushups);
    frames.forEach((frame, i) => {
      const squeezed = frame.map((p) => ({ ...p, x: p.x / aspect }));
      session = stepSession(session, [squeezed], pushups, i * 100, aspect).session;
    });
    assert.equal(session.exercise.count, 1, `aspect ${aspect}`);
  }
});

test("session: asks to choose when two people are in the picture", () => {
  assert.equal(stepSession(startSession(pushups), [left, right], pushups, 0, 1).status, "choose");
  assert.equal(stepSession(startSession(pushups), [], pushups, 0, 1).status, "empty");
});

test("session: a tap chooses a person and a missed tap changes nothing", () => {
  const chosen = chooseAt(startSession(pushups), [left, up], { x: 0.55, y: 0.6 }, pushups, 0);
  assert.ok(chosen);
  assert.equal(stepSession(chosen, [left, up], pushups, 100, 1).chosen, 1);
  assert.equal(chooseAt(startSession(pushups), [left, up], { x: 0.5, y: 0.05 }, pushups, 0), null);
});

test("session: a new exercise starts with nobody chosen", () => {
  assert.deepEqual(startSession(pushups).track, emptyTrack);
});

test("session: turning the phone keeps the count, and the next rep still counts", () => {
  const reps = [up, up, up, down, down, down, up, up, up];
  // After the turn the same body is half as large, in another part of the picture.
  const small = reps.map((frame) => frame.map((p) => ({ ...p, x: p.x / 2, y: p.y / 2 })));
  let session = startSession(pushups);
  reps.forEach((frame, i) => (session = stepSession(session, [frame], pushups, i * 100, 1).session));
  session = reframeSession(session, pushups, 900);
  assert.equal(session.exercise.count, 1);
  small.forEach((frame, i) => (session = stepSession(session, [frame], pushups, 1000 + i * 100, 1).session));
  assert.equal(session.exercise.count, 2);
});
