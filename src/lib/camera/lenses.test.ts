import assert from "node:assert/strict";
import { test } from "node:test";
import { nextLens, zoomLabel, zoomSteps } from "./lenses.ts";

const camera = (deviceId: string, label: string) => ({ kind: "videoinput" as const, deviceId, label });

test("zoom: a phone with a wide lens shows 0.5x, 1x and 2x", () => {
  assert.deepEqual(zoomSteps({ zoom: { min: 0.5, max: 10 } }), [0.5, 1, 2]);
});

test("zoom: a lens that cannot zoom out shows 1x and 2x", () => {
  assert.deepEqual(zoomSteps({ zoom: { min: 1, max: 8 } }), [1, 2]);
});

test("zoom: no buttons when there is nothing to choose", () => {
  assert.deepEqual(zoomSteps({}), []);
  assert.deepEqual(zoomSteps({ zoom: { min: 1, max: 1 } }), []);
  assert.deepEqual(zoomSteps({ zoom: { min: 1, max: 1.5 } }), []);
  // Some webcams count zoom from 100, so 1x and 2x mean nothing there.
  assert.deepEqual(zoomSteps({ zoom: { min: 100, max: 400 } }), []);
});

test("zoom: the button text is short", () => {
  assert.equal(zoomLabel(0.6000000238), "0.6x");
  assert.equal(zoomLabel(2), "2x");
});

test("lens: goes round the cameras on the same side of the phone", () => {
  const phone = [camera("a", "camera2 0, facing back"), camera("b", "camera2 1, facing front"), camera("c", "camera2 2, facing back")];
  assert.equal(nextLens(phone, "a", "environment"), "c");
  assert.equal(nextLens(phone, "c", "environment"), "a");
  assert.equal(nextLens(phone, "b", "user"), null);
});

test("lens: a laptop camera has no side, and a microphone is not a lens", () => {
  assert.equal(nextLens([camera("a", "FaceTime HD Camera"), camera("b", "USB Camera")], "a", "user"), null);
  assert.equal(nextLens([camera("a", "Front Camera"), { kind: "audioinput", deviceId: "m", label: "Front microphone" }], "a", "user"), null);
});
