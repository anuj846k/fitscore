// Records the "How to do it" lines with a Sarvam Bulbul voice, as MP3 files in public/audio/guides.
// Run again whenever a cue changes:  node --env-file=.env scripts/make-guide-audio.mjs [--force]
// Lines that already have a file are skipped, unless --force is given.
// Set VOICE=<persona id> to try a different Sarvam voice.
// Needs ffmpeg. The manifest lets a test catch audio that no longer matches the text.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EXERCISES } from "../src/lib/pose/exercises/index.ts";

const MODEL = "bulbul:v4-flash";
const VOICE = process.env.VOICE ?? "sunny_en_social";
const OUT = "public/audio/guides";

const key = process.env.SARVAM_API_KEY;
if (!key) throw new Error("Set SARVAM_API_KEY");
const forSpeech = (text) => text.replace(/°/g, " degrees");

async function speak(text, file, tries = 0) {
  const res = await fetch("https://api.sarvam.ai/text-to-speech", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-subscription-key": key },
    body: JSON.stringify({
      text: forSpeech(text),
      language_code: "en-IN",
      model: MODEL,
      speaker: VOICE,
      speech_sample_rate: 24000,
      output_audio_codec: "wav",
    }),
    signal: AbortSignal.timeout(60000),
  });
  if (res.status === 429 && tries < 5) {
    const wait = 10 * (tries + 1);
    console.log(`rate limited, waiting ${wait} s`);
    await new Promise((r) => setTimeout(r, wait * 1000));
    return speak(text, file, tries + 1);
  }
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
  const audio = (await res.json()).audios?.[0];
  if (!audio) throw new Error("No audio in the response");
  const tmp = `${file}.wav`;
  writeFileSync(tmp, Buffer.from(audio, "base64"));
  // Trim silence at both ends, even out the loudness, and save as a small MP3.
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", tmp, "-af",
    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5",
    "-ac", "1", "-b:a", "64k", file]);
  rmSync(tmp);
}

mkdirSync(OUT, { recursive: true });
const manifest = { model: MODEL, voice: VOICE, lines: {} };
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
