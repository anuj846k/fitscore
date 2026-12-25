import assert from "node:assert/strict";
import { test } from "node:test";
import { CHAIR_MS as TEST_MS, chairStands } from "../exercises/chair-stands.ts";
import { pose, run } from "./fixtures.ts";

const sit = pose({ Shoulder: [0.42, 0.3], Hip: [0.4, 0.6], Knee: [0.55, 0.6], Ankle: [0.55, 0.85] });
const stand = pose({ Shoulder: [0.55, 0.2], Hip: [0.55, 0.45], Knee: [0.55, 0.65], Ankle: [0.55, 0.85] });
const halfway = pose({ Shoulder: [0.5, 0.25], Hip: [0.5, 0.5], Knee: [0.6, 0.66], Ankle: [0.55, 0.85] });
// Knees straight but bent over at the hips: not standing up fully.
const bentOver = pose({ Shoulder: [0.75, 0.45], Hip: [0.55, 0.45], Knee: [0.55, 0.65], Ankle: [0.55, 0.85] });

test("chair stands: counts sit-stand-sit", () => {
  assert.equal(run(chairStands, [sit, stand, sit, stand, sit]).state.count, 2);
});

test("chair stands: a half stand does not count and says why", () => {
  const { state, events } = run(chairStands, [sit, halfway, sit]);
  assert.equal(state.count, 0);
  assert.equal(events[0].type, "no-rep");
});

test("chair stands: standing without straight hips does not count", () => {
  assert.equal(run(chairStands, [sit, bentOver, sit]).state.count, 0);
});

test("chair stands: must start seated", () => {
  assert.equal(run(chairStands, [stand, sit]).state.count, 0);
  assert.equal(run(chairStands, [stand, sit, stand]).state.count, 1);
});

test("chair stands: the 30 seconds start at the first rise and stop the count", () => {
  const t = [0, 1000, 2000, 3000, 1000 + TEST_MS, 1100 + TEST_MS];
  const { state, types } = run(chairStands, [sit, stand, sit, stand, sit, stand], { times: t });
  assert.equal(state.count, 2);
  assert.equal(state.done, true);
  assert.ok(types.includes("done"));
});

test("chair stands: more than halfway up when time ends still counts", () => {
  const t = [0, 1000, 2000, 3000, 1000 + TEST_MS];
  const { state } = run(chairStands, [sit, stand, sit, halfway, sit], { times: t });
  // halfway is below the halfway-up line (135°), so it does not count
  assert.equal(state.count, 1);
  const higher = pose({ Shoulder: [0.53, 0.22], Hip: [0.53, 0.47], Knee: [0.58, 0.66], Ankle: [0.55, 0.85] });
  const result = run(chairStands, [sit, stand, sit, higher, sit], { times: t });
  assert.equal(result.state.count, 2);
});

test("chair stands: shows the time left", () => {
  const { state } = run(chairStands, [sit, stand], { times: [0, 1000] });
  assert.equal(chairStands.detail(state, 11_000), "0:20 left");
  assert.match(chairStands.detail(chairStands.start, 0) ?? "", /30 seconds start when you first stand up/);
});

test("chair stands: sitting down first does not start the clock", () => {
  const { state } = run(chairStands, [stand, sit, sit], { times: [0, 5000, 20_000] });
  assert.equal(state.startMs, null);
});
