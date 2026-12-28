import assert from "node:assert/strict";
import test from "node:test";
import type { Profile } from "../../../src/lib/score/plans.ts";
import { challengeFor, nextExercise, streak, weekOf, type DailyExercise, type DailyResult } from "./daily.ts";

const man: Profile = { age: 28, sex: "man" };
const did = (date: string, exercise: DailyExercise = "squats", value = 20, target = 20): DailyResult => ({ date, exercise, value, target });

test("the first target is half of Good for the age and sex", () => {
  // Men of 20-29: Good is 22 push-ups, and a 95-second plank.
  assert.deepEqual(challengeFor("pushups", man, []), { exercise: "pushups", target: 11, reason: "first" });
  assert.deepEqual(challengeFor("plank", man, []), { exercise: "plank", target: 50, reason: "first" });
});

test("after a test, the first target is half of the own result", () => {
  assert.deepEqual(challengeFor("squats", man, [], { squats: 48 }), { exercise: "squats", target: 24, reason: "test" });
  assert.equal(challengeFor("squats", man, [], { squats: 0 }).reason, "first");
});

test("the target goes one step up when it was reached, and down when it was not", () => {
  assert.deepEqual(challengeFor("squats", man, [did("2026-12-01", "squats", 40, 20)]), { exercise: "squats", target: 21, reason: "up" });
  assert.deepEqual(challengeFor("highknees", man, [did("2026-12-01", "highknees", 200, 200)]), { exercise: "highknees", target: 210, reason: "up" });
  assert.deepEqual(challengeFor("squats", man, [did("2026-12-01", "squats", 12, 20)]), { exercise: "squats", target: 12, reason: "same" });
  assert.equal(challengeFor("pushups", man, [did("2026-12-01", "pushups", 0, 5)]).target, 1);
});

test("the four exercises take turns, and people can ask for another one", () => {
  assert.equal(nextExercise([]), "pushups");
  assert.equal(nextExercise([did("2026-12-01", "pushups")]), "squats");
  assert.equal(nextExercise([did("2026-12-01", "plank")]), "pushups");
  assert.equal(nextExercise([did("2026-12-01", "pushups")], 1), "highknees");
});

test("a streak counts the days in a row", () => {
  const days = ["2026-12-24", "2026-12-25", "2026-12-26"].map((d) => did(d));
  assert.equal(streak(days, [], "2026-12-26"), 3);
  assert.equal(streak(days, [], "2026-12-27"), 3, "today is not over yet");
  assert.equal(streak(days, [], "2026-12-28"), 0, "yesterday was missed");
  assert.equal(streak([], [], "2026-12-28"), 0);
});

test("a rest day does not break the streak and does not count", () => {
  // 2026-12-27 is a Sunday.
  const days = [did("2026-12-26"), did("2026-12-28")];
  assert.equal(streak(days, [0], "2026-12-28"), 2);
  assert.equal(streak(days, [], "2026-12-28"), 1);
  assert.equal(streak(days, [0, 1, 2, 3, 4, 5, 6], "2027-01-20"), 2, "it also ends when every day is a rest day");
});

test("the week starts on Monday and shows each day", () => {
  const week = weekOf("2026-12-31", [did("2026-12-28")], [3, 0]);
  assert.deepEqual(week.map((d) => d.state), ["done", "missed", "rest", "today", "open", "open", "rest"]);
  assert.equal(week[0].date, "2026-12-28");
  assert.equal(weekOf("2027-01-03", [], [])[0].date, "2026-12-28", "Sunday is the last day of the week");
});

test("an older week keeps today where it is", () => {
  const week = weekOf("2026-12-31", [did("2026-12-22"), did("2026-12-28")], [3, 0], 1);
  assert.equal(week[0].date, "2026-12-21");
  assert.deepEqual(week.map((d) => d.state), ["open", "done", "rest", "missed", "missed", "missed", "rest"]);
});

test("a new person has no missed days", () => {
  assert.ok(weekOf("2026-12-31", [], []).every((d) => d.state !== "missed"));
});
