import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY, nextTestStep, parseSaved, withDaily, withTestStep, type Saved } from "./saved.ts";

const person: Saved = { ...EMPTY, profile: { age: 28, sex: "man" } };

test("what was saved is read back the same", () => {
  const saved = withDaily({ ...person, language: "ta", coach: "ustad", restDays: [6] }, { date: "2026-12-28", exercise: "squats", value: 20, target: 19 });
  assert.deepEqual(parseSaved(JSON.stringify(saved)), saved);
});

test("broken saved data never stops the app", () => {
  for (const raw of [null, "", "{", "null", "3", '"x"']) assert.deepEqual(parseSaved(raw), EMPTY);
  const odd = parseSaved('{"profile":{"age":5},"language":"xx","restDays":[9,-1,2],"daily":[null,{"date":"today"}],"running":{"rowing":3,"plank":60},"tests":[{"date":"2026-12-01","score":400}]}');
  assert.deepEqual(odd, { ...EMPTY, restDays: [2], running: { plank: 60 } });
});

test("a test gives a FitScore after the fourth exercise, not before", () => {
  let saved = person;
  for (const [step, value] of [["pushups", 22], ["squats", 37], ["highknees", 205]] as const) {
    assert.equal(nextTestStep(saved.running), step);
    saved = withTestStep(saved, step, value, "2026-12-28");
    assert.equal(saved.tests.length, 0);
  }
  saved = withTestStep(saved, "plank", 95, "2026-12-28");
  // Every result is exactly at the start of Good, so the score is 40.
  assert.deepEqual(saved.tests, [{ date: "2026-12-28", score: 40, values: { pushups: 22, squats: 37, highknees: 205, plank: 95 } }]);
  assert.deepEqual(saved.running, {});
});

test("doing the challenge twice keeps the better result", () => {
  const day = { date: "2026-12-28", exercise: "squats", target: 19 } as const;
  const once = withDaily(person, { ...day, value: 25 });
  assert.equal(withDaily(once, { ...day, value: 10 }).daily[0].value, 25);
  const better = withDaily(once, { ...day, value: 30 });
  assert.deepEqual(better.daily.map((d) => d.value), [30]);
});
