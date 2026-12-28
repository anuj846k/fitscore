import assert from "node:assert/strict";
import test from "node:test";
import { roundOf } from "../coach/round.ts";
import { cameraPath, coachPath, readCameraSettings, readMessage, readRound, type CameraSettings } from "./bridge.ts";

const hashOf = (path: string) => path.slice(path.indexOf("#"));

test("the camera settings arrive on the page as the app sent them", () => {
  const settings: CameraSettings = { target: 19, language: "hi", coach: "ustad" };
  const path = cameraPath("squats", settings);
  assert.ok(path.startsWith("/app/camera/squats#"));
  assert.deepEqual(readCameraSettings(hashOf(path)), settings);
});

test("missing or impossible camera settings become the normal ones", () => {
  const normal: CameraSettings = { target: null, language: "en", coach: "calm" };
  for (const hash of ["", "#", "#%", "#null", `#${encodeURIComponent('{"target":-3,"language":"xx","coach":"boss"}')}`]) {
    assert.deepEqual(readCameraSettings(hash), normal, hash);
  }
});

test("a finished round arrives on the coach page, and only numbers are in it", () => {
  const results = Object.fromEntries(
    (["pushups", "squats", "highknees", "plank"] as const).map((metric) => [metric, { metric, value: 20, method: "camera" as const }]),
  );
  const round = roundOf("home", "ta", { age: 28, sex: "woman" }, results);
  assert.deepEqual(readRound(hashOf(coachPath(round))), round);
  assert.equal(readRound("#nonsense"), null);
});

test("the app reads the messages of the camera page and ignores all others", () => {
  assert.deepEqual(readMessage('{"type":"result","exercise":"squats","value":16}'), { type: "result", exercise: "squats", value: 16 });
  for (const type of ["target", "settings", "byHand", "close"]) assert.deepEqual(readMessage(JSON.stringify({ type })), { type });
  for (const raw of ["", "null", "{}", '{"type":"pay"}', '{"type":"result","exercise":"rowing","value":3}', '{"type":"result","exercise":"squats","value":1.5}', { source: "react-devtools" }]) {
    assert.equal(readMessage(raw), null);
  }
});
