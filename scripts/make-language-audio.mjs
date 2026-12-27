// Records the coach and the "How to do it" steps in every other language with Sarvam Bulbul, in public/audio/languages/<id>.
// Then Sarvam Saaras listens to each clip. If it does not hear the same line, the clip is recorded again.
// Run it after scripts/translate-lines.mjs:  node --env-file=.env scripts/make-language-audio.mjs [language ids] [--force]
// Only new and changed lines are recorded. Needs ffmpeg. The manifests let a test catch audio that no longer matches the text.
import { existsSync, openAsBlob, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isLanguageId, LANGUAGES, TRANSLATED_IDS } from "../src/lib/languages/languages.ts";
import { SPOKEN } from "../src/lib/languages/texts.ts";
import { sameWords } from "../src/lib/sarvam/same-words.ts";
import { listen, speech } from "../src/lib/sarvam/speech.ts";
import { askSarvam, recordLines, saveSpeech } from "./save-speech.mjs";

const TRIES = 3;
const chosen = process.argv.slice(2).filter(isLanguageId);
const doubts = [];

for (const id of chosen.length ? chosen : TRANSLATED_IDS) {
  const { voice, code } = LANGUAGES[id];
  const texts = JSON.parse(readFileSync(`src/lib/languages/${id}.json`, "utf8"));
  const lines = Object.fromEntries(Object.entries(SPOKEN).map(([clip, line]) => [clip, texts[line] ?? line]));
  const folder = join("public/audio/languages", id);
  const manifest = join(folder, "manifest.json");
  const before = existsSync(manifest) ? JSON.parse(readFileSync(manifest, "utf8")) : {};

  await recordLines(folder, lines, before, async (text, file) => {
    let heard = "";
    for (let i = 0; i < TRIES; i++) {
      await saveSpeech(() => speech(text, "wav", { voice, language: code }), file);
      const blob = await openAsBlob(file);
      // Silence gives no text, and that is also a bad clip.
      heard = await askSarvam(() => listen(blob, text, code)).catch((e) => String(e));
      if (sameWords(text, heard)) return;
    }
    doubts.push(`${file}\n  text:  ${text}\n  heard: ${heard}`);
  });
  writeFileSync(manifest, JSON.stringify(lines, null, 2) + "\n");
}
if (doubts.length) console.log(`\nListen to these clips yourself:\n${doubts.join("\n")}`);
