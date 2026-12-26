// Records the "How to do it" lines with a Sarvam Bulbul voice, as MP3 files in public/audio/guides.
// Run again whenever a cue changes:  node --env-file=.env scripts/make-guide-audio.mjs [--force]
// Lines that already have a file are skipped, unless --force is given.
// Set VOICE=<persona id> to try a different Sarvam voice.
// Needs ffmpeg. The manifest lets a test catch audio that no longer matches the text.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EXERCISES } from "../src/lib/pose/exercises/index.ts";
import { MODEL, speech, VOICE } from "../src/lib/sarvam/speech.ts";
import { saveSpeech } from "./save-speech.mjs";

const voice = process.env.VOICE ?? VOICE;
const OUT = "public/audio/guides";

mkdirSync(OUT, { recursive: true });
const manifest = { model: MODEL, voice, lines: {} };
for (const exercise of Object.values(EXERCISES)) {
  manifest.lines[exercise.id] = exercise.cues;
  for (const [i, cue] of exercise.cues.entries()) {
    const file = join(OUT, `${exercise.id}-${i}.mp3`);
    if (existsSync(file) && !process.argv.includes("--force")) continue;
    await saveSpeech(() => speech(cue, "wav", { voice }), file);
    console.log("saved", file);
  }
}
writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
