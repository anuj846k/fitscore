// Translates every line people hear or read during an exercise with Sarvam Translate, into src/lib/languages/<id>.json.
// Run again whenever an English line changes:  node --env-file=.env scripts/translate-lines.mjs
// Only new lines are translated, so corrections made by hand in the JSON files stay. Read the new lines before you record them.
// If a voice says a count such as "150!" badly, add it by hand with the number in words. It stays too.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { LANGUAGES, TRANSLATED_IDS } from "../src/lib/languages/languages.ts";
import { COUNTS, LINES } from "../src/lib/languages/texts.ts";
import { translation } from "../src/lib/sarvam/translation.ts";
import { askSarvam } from "./save-speech.mjs";

for (const id of TRANSLATED_IDS) {
  const file = `src/lib/languages/${id}.json`;
  const before = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  const after = {};
  for (const line of LINES) {
    after[line] = before[line] ?? (await askSarvam(() => translation(line, LANGUAGES[id].code)));
    if (!before[line]) console.log(id, line, "->", after[line]);
  }
  for (const count of COUNTS) if (before[count]) after[count] = before[count];
  writeFileSync(file, JSON.stringify(after, null, 2) + "\n");
}
