import assert from "node:assert/strict";
import test from "node:test";
import { createPuppet, type Beats } from "./puppet.ts";

const beats: Beats = [0.2, 0.45, 0.6];
/** Runs the puppet at 60 pictures a second, and gives the reps and the last depth. */
function run(puppet: ReturnType<typeof createPuppet>, from: number, to: number) {
  let reps = 0;
  let depth = 0;
  for (let now = from; now <= to; now += 16) {
    const next = puppet.step(now, beats);
    depth = next.depth;
    if (next.rep) reps++;
  }
  return { reps, depth };
}

test("the loop moves the figure but does not count reps", () => {
  const puppet = createPuppet();
  assert.equal(run(puppet, 0, 1500).depth, 1);
  assert.equal(run(puppet, 1516, 9000).reps, 0);
});

test("a tap is one rep", () => {
  const puppet = createPuppet();
  puppet.tap(1000);
  assert.deepEqual(run(puppet, 1000, 2100), { reps: 1, depth: 0 });
});

test("pulling it down and letting go is one rep, and a small pull is none", () => {
  const puppet = createPuppet();
  puppet.pull(200);
  assert.ok(run(puppet, 0, 400).depth > 0.99);
  puppet.release();
  assert.deepEqual(run(puppet, 416, 1200), { reps: 1, depth: 0 });
  puppet.pull(40);
  run(puppet, 1216, 1600);
  puppet.release();
  assert.equal(run(puppet, 1616, 2400).reps, 0);
});

test("with less motion, the figure stands still until people touch it", () => {
  const puppet = createPuppet();
  assert.equal(puppet.step(0, beats, true).depth, 0);
  assert.equal(puppet.step(1200, beats, true).depth, 0);
});
