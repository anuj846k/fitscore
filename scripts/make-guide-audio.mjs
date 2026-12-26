// Records the "How to do it" lines with a Sarvam Bulbul voice, as MP3 files in public/audio/guides.
// Run again whenever a cue changes:  node --env-file=.env scripts/make-guide-audio.mjs [--force]
// Lines that already have a file are skipped, unless --force is given.
// Set VOICE=<persona id> to try a different Sarvam voice.
// Needs ffmpeg. The manifest lets a test catch audio that no longer matches the text.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EXERCISES } from "../src/lib/pose/exercises/index.ts";
import { MODEL, speech, VOICE } from "../src/lib/sarvam/speech.ts";

const voice = process.env.VOICE ?? VOICE;
const OUT = "public/audio/guides";

async function speak(text, file, tries = 0) {
  const result = await speech(text, "wav", { voice });
  if (!result.ok && result.status === 429 && tries < 5) {
    const wait = 10 * (tries + 1);
    console.log(`rate limited, waiting ${wait} s`);
    await new Promise((r) => setTimeout(r, wait * 1000));
    return speak(text, file, tries + 1);
  }
  if (!result.ok) throw new Error(`${result.status} ${result.error}`);
  const tmp = `${file}.wav`;
  writeFileSync(tmp, Buffer.from(result.base64, "base64"));
  // Trim silence at both ends, even out the loudness, and save as a small MP3.
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", tmp, "-af",
    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5",
    "-ac", "1", "-b:a", "64k", file]);
  rmSync(tmp);
}

mkdirSync(OUT, { recursive: true });
const manifest = { model: MODEL, voice, lines: {} };
for (const exercise of Object.values(EXERCISES)) {
  manifest.lines[exercise.id] = exercise.cues;
  for (const [i, cue] of exercise.cues.entries()) {
    const file = join(OUT, `${exercise.id}-${i}.mp3`);
    if (existsSync(file) && !process.argv.includes("--force")) continue;
    await speak(cue, file);
    console.log("saved", file);
  }
}
writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
