import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { clipFolder } from "../coach/coaches.ts";
import { TRANSLATED_IDS } from "./languages.ts";
import { COUNTS, LINES, SPOKEN } from "./texts.ts";
import { translate, type Texts } from "./translate.ts";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const textsOf = (id: string): Texts => JSON.parse(read(`./${id}.json`));
const numbers = (line: string) => (line.match(/\d+/g) ?? []).sort();

test("every line has a translation in every language, with the same numbers and no English words", () => {
  for (const id of TRANSLATED_IDS) {
    const texts = textsOf(id);
    const keys = Object.keys(texts);
    assert.deepEqual(keys.filter((line) => !COUNTS.includes(line)), LINES, `Run scripts/translate-lines.mjs for ${id}`);
    for (const [line, text] of Object.entries(texts)) {
      if (!COUNTS.includes(line)) assert.deepEqual(numbers(text), numbers(line), `${id}: ${line}`);
      assert.doesNotMatch(text, /[a-z]/i, `${id}: ${line}`);
    }
  }
});

test("every line that a counter shows on the screen can be translated", () => {
  const folder = new URL("../pose/exercises/", import.meta.url);
  const files = readdirSync(folder).filter((f) => f !== "index.ts" && f.endsWith(".ts") && !f.endsWith(".test.ts"));
  const shown = files.flatMap((f) => [...read(`../pose/exercises/${f}`).matchAll(/(?:reason|halfDown|halfUp): "([^"]+)"|(?:outOfPosition|breakForm)\([^"\n]*"([^"]+)"/g)].map((m) => m[1] ?? m[2]));
  assert.ok(shown.length >= 17, `only ${shown.length} lines found`);
  for (const line of shown) assert.ok(LINES.includes(line), line);
});

test("every spoken line has a recording in every language that still matches its text", () => {
  for (const id of TRANSLATED_IDS) {
    const texts = textsOf(id);
    const folder = `../../../public/audio/${clipFolder("calm", id)}/`;
    const recorded = JSON.parse(read(`${folder}manifest.json`));
    assert.deepEqual(recorded, Object.fromEntries(Object.entries(SPOKEN).map(([clip, line]) => [clip, texts[line] ?? line])), `Run scripts/make-language-audio.mjs ${id}`);
    for (const clip of Object.keys(SPOKEN)) assert.ok(existsSync(new URL(`${folder}${clip}.mp3`, import.meta.url)), `${id}/${clip}.mp3`);
  }
});

test("only Calm changes its language", () => {
  assert.equal(clipFolder("calm", "en"), "coach/calm");
  assert.equal(clipFolder("calm", "ta"), "languages/ta");
  assert.equal(clipFolder("ustad", "ta"), "coach/ustad");
});

test("numbers are put into the translated line", () => {
  const hi = textsOf("hi");
  assert.equal(translate(hi, "Time is up. Final count: 7."), "समय पूरा हुआ। कुल गिनती: 7");
  assert.equal(translate(hi, "The video ended. Final time: 1:05."), "वीडियो खत्म हुआ। कुल समय: 1:05");
  assert.equal(translate(hi, "Hold ended at 1:09. Hips too low: lift them."), "होल्ड 1:09 पर रुका। कूल्हे बहुत नीचे हैं: ऊपर उठाइए।");
});

test("a line without a translation stays in English", () => {
  assert.equal(translate({}, "Lift your hips."), "Lift your hips.");
  assert.equal(translate({}, "Hold ended at 1:09. Hips too low: lift them."), "Hold ended at 1:09. Hips too low: lift them.");
});
