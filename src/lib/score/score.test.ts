import assert from "node:assert/strict";
import { test } from "node:test";
import { levelsFor } from "./levels.ts";
import { fitScore, PLANS } from "./plans.ts";
import { rate } from "./rate.ts";

const man34 = levelsFor("pushups", "man", 34);

test("push-ups: a 34-year-old man with 18 is Good (CSEP 30-39: 17-21)", () => {
  assert.deepEqual(man34.limits, [30, 22, 17, 12]);
  const r = rate(18, man34);
  assert.equal(r.rating, "Good");
  assert.ok(r.points >= 40 && r.points < 60);
  assert.deepEqual(r.next, { value: 22, rating: "Very good" });
});

test("points rise with every rep and stay between 0 and 100", () => {
  let last = 0;
  for (let reps = 0; reps <= 80; reps++) {
    const { points } = rate(reps, man34);
    assert.ok(points >= last, `points dropped at ${reps}`);
    assert.ok(points >= 0 && points <= 100);
    last = points;
  }
  assert.equal(rate(0, man34).points, 0);
  assert.equal(rate(80, man34).points, 100);
  assert.equal(rate(30, man34).rating, "Excellent");
  assert.equal(rate(30, man34).next, null);
});

test("times: faster is better", () => {
  const run = levelsFor("run", "man", 25);
  assert.equal(rate(600, run).rating, "Excellent");
  assert.equal(rate(900, run).rating, "Needs work");
  assert.ok(rate(700, run).points > rate(800, run).points);
});

test("chair stands use the senior chart from 60 and our levels below", () => {
  assert.match(levelsFor("chair-stands", "woman", 72).source, /Senior Fitness Test/);
  assert.deepEqual(levelsFor("chair-stands", "woman", 72).limits, [18, 15, 13, 10]);
  assert.match(levelsFor("chair-stands", "man", 35).source, /FitScore levels/);
});

test("women's push-ups use the knee chart", () => {
  assert.deepEqual(levelsFor("pushups", "woman", 25).limits, [30, 21, 15, 10]);
});

test("the FitScore is the average of the scored steps and waits for all of them", () => {
  const profile = { age: 34, sex: "man" as const };
  const home = PLANS.home;
  assert.equal(fitScore(home, { pushups: { metric: "pushups", value: 18, method: "camera" } }, profile).score, null);
  assert.deepEqual(home.scored, ["pushups", "chair-stands", "plank"]);
  const done = fitScore(
    home,
    {
      pushups: { metric: "pushups", value: 18, method: "camera" },
      "chair-stands": { metric: "chair-stands", value: 18, method: "camera" },
      plank: { metric: "plank", value: 60, method: "camera" },
    },
    profile,
  );
  assert.equal(done.parts.length, 3);
  assert.equal(done.score, Math.round(done.parts.reduce((a, p) => a + p.rated.points, 0) / 3));
});

test("the card type is named after the exercise with the most points", async () => {
  const { strongest } = await import("./plans.ts");
  const profile = { age: 34, sex: "man" as const };
  const { parts } = fitScore(
    PLANS.home,
    { pushups: { metric: "pushups", value: 35, method: "camera" }, "chair-stands": { metric: "chair-stands", value: 10, method: "camera" } },
    profile,
  );
  assert.deepEqual(strongest(parts), { step: "pushups", title: "The Pusher" });
  assert.equal(strongest([]), null);
});

test("plank: longer holds score higher, and 0 seconds scores 0", () => {
  const plank = levelsFor("plank", "woman", 28);
  assert.equal(rate(0, plank).points, 0);
  assert.ok(rate(90, plank).points > rate(60, plank).points);
  assert.equal(rate(200, plank).rating, "Excellent");
});
