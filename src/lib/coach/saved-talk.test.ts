import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import type { Round } from "./round.ts";
import { readTalk, saveTalk, type Turn } from "./saved-talk.ts";

const round: Round = { plan: "home", coach: "calm", language: "en", profile: { age: 30, sex: "man" }, results: { pushups: 12, squats: 30, highknees: 150, plank: 60 } };
const turn: Turn = { coach: "calm", language: "en", question: null, text: "Well done.", audio: "x".repeat(100) };
const nothing = { asked: 0, turns: [] };

/** A browser that can store `space` characters. */
function browser(space = Infinity) {
  const data = new Map<string, string>();
  const setItem = (key: string, value: string) => {
    if (value.length > space) throw new DOMException("full", "QuotaExceededError");
    data.set(key, value);
  };
  Object.assign(globalThis, { window: { localStorage: { getItem: (key: string) => data.get(key) ?? null, setItem } } });
  return data;
}
afterEach(() => void Reflect.deleteProperty(globalThis, "window"));

test("inside the phone app, the talk is only in the storage that ends with the page", () => {
  const kept = browser();
  const page = new Map<string, string>();
  Object.assign(window, { ReactNativeWebView: {}, sessionStorage: { getItem: (key: string) => page.get(key) ?? null, setItem: (key: string, value: string) => page.set(key, value) } });
  saveTalk(round, { asked: 1, turns: [turn] });
  assert.deepEqual(readTalk(round), { asked: 1, turns: [turn] });
  assert.equal(kept.size, 0);
});

test("the talk stays for the same result, in every language and with every coach", () => {
  browser();
  assert.deepEqual(readTalk(round), nothing);
  saveTalk(round, { asked: 2, turns: [turn] });
  assert.deepEqual(readTalk(round), { asked: 2, turns: [turn] });
  assert.deepEqual(readTalk({ ...round, language: "ta" }), { asked: 2, turns: [turn] });
  assert.deepEqual(readTalk({ ...round, coach: "ustad", language: "hi" }), { asked: 2, turns: [turn] });
});

test("a new result starts a new talk", () => {
  browser();
  saveTalk(round, { asked: 5, turns: [turn] });
  assert.deepEqual(readTalk({ ...round, results: { ...round.results, pushups: 13 } }), nothing);
});

test("when storage is almost full, the words stay and the sound goes", () => {
  browser(300);
  saveTalk(round, { asked: 1, turns: [turn, turn] });
  assert.deepEqual(readTalk(round), { asked: 1, turns: [{ ...turn, audio: null }, { ...turn, audio: null }] });
});

test("blocked or broken storage is not a problem", () => {
  browser(0);
  saveTalk(round, { asked: 1, turns: [turn] });
  assert.deepEqual(readTalk(round), nothing);
  browser().set("fitscore:coach-talk", "{oops");
  assert.deepEqual(readTalk(round), nothing);
});
