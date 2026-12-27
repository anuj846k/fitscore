import assert from "node:assert/strict";
import { test } from "node:test";

type Store = typeof import("./store.ts");
const profile = { age: 30, sex: "man" as const };
const result = { metric: "pushups" as const, value: 18, method: "typed" as const };

/** A fresh copy of the store, with a browser window whose storage behaves as given. */
async function storeWith(storage: Partial<Storage>, name: string): Promise<Store> {
  Object.assign(globalThis, { window: { localStorage: storage, addEventListener() {}, removeEventListener() {} } });
  return import(`./store.ts?${name}`);
}

function memoryStorage(): Partial<Storage> & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

test("the round and results are saved in the browser", async () => {
  const storage = memoryStorage();
  const store = await storeWith(storage, "normal");
  store.startPlan("home", profile);
  store.saveResult("pushups", result);
  assert.deepEqual(store.readSaved().profile, profile);
  assert.deepEqual(JSON.parse(storage.data.get("fitscore:v1")!).results.pushups, result);
});

test("a saved result of an exercise that was removed is left out", async () => {
  const storage = memoryStorage();
  const results = { pushups: result, cardio: { metric: "row", value: 112, method: "typed" } };
  storage.data.set("fitscore:v1", JSON.stringify({ profile, plan: "gym", results, history: [] }));
  const store = await storeWith(storage, "removed");
  assert.deepEqual(store.readSaved().results, { pushups: result });
});

test("when storage is blocked, the round is kept for the visit", async () => {
  const blocked = () => {
    throw new DOMException("blocked", "SecurityError");
  };
  const store = await storeWith({ getItem: blocked, setItem: blocked }, "blocked");
  assert.equal(store.readSaved().profile, null);
  store.startPlan("home", profile);
  store.saveResult("pushups", result);
  const saved = store.readSaved();
  assert.equal(saved.plan, "home");
  assert.deepEqual(saved.profile, profile);
  assert.deepEqual(saved.results.pushups, result);
});

test("when storage is full, the newest results are not lost", async () => {
  const storage = memoryStorage();
  storage.data.set("fitscore:v1", JSON.stringify({ profile, plan: "home", results: {}, history: [] }));
  const store = await storeWith(storage, "full");
  storage.setItem = () => {
    throw new DOMException("full", "QuotaExceededError");
  };
  store.saveResult("pushups", result);
  assert.deepEqual(store.readSaved().results.pushups, result);
});

test("the language of the coach is kept, and an unknown one becomes English", async () => {
  const storage = memoryStorage();
  const store = await storeWith(storage, "language");
  assert.equal(store.readSaved().language, "en");
  store.chooseLanguage("ta");
  store.startPlan("home", profile);
  assert.equal(store.readSaved().language, "ta");
  storage.data.set("fitscore:v1", JSON.stringify({ language: "xx" }));
  assert.equal(store.readSaved().language, "en");
});
