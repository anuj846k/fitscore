// Records every coach line with Sarvam, one time, as MP3 files in public/audio/coach.
// Run again whenever a line changes:  node --env-file=.env scripts/make-coach-audio.mjs [--force]
// Only new and changed lines are recorded. After you change a voice, use --force to record them all.
// Needs ffmpeg. The manifest lets a test catch audio that no longer matches the text.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { COACHES } from "../src/lib/coach/coaches.ts";
import { clonedSpeech, speech } from "../src/lib/sarvam/speech.ts";
import { saveSpeech } from "./save-speech.mjs";

const OUT = "public/audio/coach";
const MANIFEST = join(OUT, "manifest.json");

const recorded = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
for (const [id, coach] of Object.entries(COACHES)) {
  mkdirSync(join(OUT, id), { recursive: true });
  const { voice, language, lines, clonedVoiceEnv } = coach;
  const cloned = clonedVoiceEnv && process.env[clonedVoiceEnv]?.trim();
  const before = recorded[id] ?? {};
  recorded[id] = {};
  for (const [line, text] of Object.entries(lines)) {
    const file = join(OUT, id, `${line}.mp3`);
    if (before[line] !== text || !existsSync(file) || process.argv.includes("--force")) {
      await saveSpeech(() => (cloned ? clonedSpeech(text, cloned, language) : speech(text, "wav", { voice, language })), file);
      console.log("saved", file);
    }
    recorded[id][line] = text;
  }
}
writeFileSync(MANIFEST, JSON.stringify(recorded, null, 2) + "\n");
