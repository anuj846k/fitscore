import assert from "node:assert/strict";
import { test } from "node:test";
import { levelsFor, MAX_AGE, METRICS, MIN_AGE, type Metric, type Sex } from "./levels.ts";
import { fitScore, PLANS } from "./plans.ts";
import { fullScoreResult, rate, resultFor } from "./rate.ts";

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

test("women's push-ups use the knee chart", () => {
  assert.deepEqual(levelsFor("pushups", "woman", 25).limits, [30, 21, 15, 10]);
});

test("the FitScore is the average of the scored steps and waits for all of them", () => {
  const profile = { age: 34, sex: "man" as const };
  const home = PLANS.home;
  assert.equal(fitScore(home, { pushups: { metric: "pushups", value: 18, method: "camera" } }, profile).score, null);
  assert.deepEqual(home.scored, ["pushups", "squats", "highknees", "plank"]);
  const done = fitScore(
    home,
    {
      pushups: { metric: "pushups", value: 18, method: "camera" },
      squats: { metric: "squats", value: 18, method: "camera" },
      highknees: { metric: "highknees", value: 170, method: "camera" },
      plank: { metric: "plank", value: 60, method: "camera" },
    },
    profile,
  );
  assert.equal(done.parts.length, 4);
  assert.equal(done.score, Math.round(done.parts.reduce((a, p) => a + p.rated.points, 0) / 4));
});

test("the card type is named after the exercise with the most points", async () => {
  const { strongest } = await import("./plans.ts");
  const profile = { age: 34, sex: "man" as const };
  const { parts } = fitScore(
    PLANS.home,
    { pushups: { metric: "pushups", value: 35, method: "camera" }, squats: { metric: "squats", value: 10, method: "camera" } },
    profile,
  );
  assert.deepEqual(strongest(parts), { step: "pushups", title: "The Pusher" });
  assert.equal(strongest([]), null);
});

test("every chart is in order, and does not get harder with age", () => {
  for (const metric of METRICS) {
    for (const sex of ["man", "woman"] as const) {
      const sign = metric === "run" ? -1 : 1;
      let younger = levelsFor(metric, sex, MIN_AGE).limits;
      for (let age = MIN_AGE; age <= MAX_AGE; age++) {
        const { limits } = levelsFor(metric, sex, age);
        limits.slice(1).forEach((limit, i) => assert.ok(limit * sign <= limits[i] * sign, `${metric} ${sex} ${age}`));
        // One number in the published push-up chart goes up by one for women over 60.
        if (metric !== "pushups") limits.forEach((limit, i) => assert.ok(limit * sign <= younger[i] * sign, `${metric} ${sex} ${age}`));
        younger = limits;
      }
    }
  }
});

test("an average person in the studies gets about 50 points", () => {
  const points = (metric: Metric, sex: Sex, age: number, value: number) => rate(value, levelsFor(metric, sex, age)).points;
  // Cooper Institute medians.
  for (const [sex, age, seconds] of [["man", 25, 718], ["man", 45, 785], ["man", 65, 979], ["woman", 25, 855], ["woman", 55, 1085]] as const) {
    assert.ok(Math.abs(points("run", sex, age, seconds) - 50) <= 4, `run ${sex} ${age}`);
  }
  // Plank study medians, and the step test average of active and inactive adults under 25.
  assert.ok(Math.abs(points("plank", "man", 20, 110) - 50) <= 5);
  assert.ok(Math.abs(points("plank", "woman", 20, 72) - 50) <= 5);
  assert.ok(Math.abs(points("highknees", "man", 21, 218) - 50) <= 2);
});

test("the scoring chart: every step starts exactly at its points", () => {
  for (const metric of ["pushups", "squats", "highknees", "run", "plank"] as const) {
    const levels = levelsFor(metric, "woman", 42);
    [...levels.limits].reverse().forEach((limit, i) => {
      assert.equal(resultFor((i + 1) * 20, levels), limit, metric);
      assert.equal(rate(limit, levels).points, (i + 1) * 20, metric);
    });
    const best = fullScoreResult(levels);
    assert.equal(rate(best, levels).points, 100);
    assert.ok(rate(best + (levels.lowerIsBetter ? 1 : -1), levels).points < 100);
  }
});

test("high knees: more lifts score higher, and older people need fewer", () => {
  const young = levelsFor("highknees", "man", 25);
  assert.equal(rate(0, young).points, 0);
  assert.equal(rate(260, young).rating, "Excellent");
  assert.ok(rate(200, young).points > rate(170, young).points);
  assert.ok(rate(170, levelsFor("highknees", "man", 60)).points > rate(170, young).points);
});

test("plank: longer holds score higher, and 0 seconds scores 0", () => {
  const plank = levelsFor("plank", "woman", 28);
  assert.equal(rate(0, plank).points, 0);
  assert.ok(rate(90, plank).points > rate(60, plank).points);
  assert.equal(rate(200, plank).rating, "Excellent");
});
