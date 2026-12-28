import assert from "node:assert/strict";
import test from "node:test";
import { parseReport, reportMessage } from "./report.ts";

const report = { text: "Do 500 push-ups now.", reason: "harmful", coach: "calm", language: "en" };

test("a report has only the answer, the reason, the coach and the language", () => {
  assert.deepEqual(parseReport({ ...report, age: 30, question: "secret" }), report);
});

test("a broken report is not accepted", () => {
  for (const bad of [null, "x", {}, { ...report, text: " " }, { ...report, text: "x".repeat(1201) }, { ...report, reason: "boring" }, { ...report, coach: "boss" }, { ...report, language: "xx" }]) {
    assert.equal(parseReport(bad), null);
  }
});

test("the text of an answer cannot call people in the channel", () => {
  const message = reportMessage(parseReport({ ...report, text: "@everyone look" })!);
  assert.deepEqual(message.allowed_mentions, { parse: [] });
  assert.match(message.content, /harmful or rude/);
});
