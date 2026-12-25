// Records the "How to do it" lines with a Gemini studio voice, as MP3 files in public/audio/guides.
// Run again whenever a cue changes:  GEMINI_API_KEY=... node scripts/make-guide-audio.mjs [--force]
// Lines that already have a file are skipped, unless --force is given.
// Needs ffmpeg. The manifest lets a test catch audio that no longer matches the text.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { EXERCISES } from "../src/lib/pose/exercises/index.ts";

const MODEL = "gemini-3.8-flash-tts";
const VOICE = "Puck";
const STYLE = "an upbeat, friendly personal trainer giving clear instructions, warm and motivating, not shouting";
const OUT = "public/audio/guides";

const key = process.env.GEMINI_API_KEY;
if (!key) throw new Error("Set GEMINI_API_KEY");
const forSpeech = (text) => text.replace(/°/g, " degrees");

function wav(pcm, rate) {
  const h = Buffer.alloc(44);
  h.write("RIFF"); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

async function speak(text, file, tries = 0) {
  const body = {
    contents: [{ role: "user", parts: [{ text: forSpeech(text), speechMetadata: { style: STYLE } }] }],
    generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } } },
  };
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120000),
  });
  if (res.status === 429 && tries < 6) {
    // The free tier allows only a few requests a minute: wait and try again.
    const wait = 25 * (tries + 1);
    console.log(`rate limited, waiting ${wait} s`);
    await new Promise((r) => setTimeout(r, wait * 1000));
    return speak(text, file, tries + 1);
  }
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
  const part = (await res.json()).candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part) throw new Error("No audio in the response");
  const rate = Number(part.inlineData.mimeType.match(/rate=(\d+)/)?.[1] ?? 24000);
  const tmp = `${file}.wav`;
  writeFileSync(tmp, wav(Buffer.from(part.inlineData.data, "base64"), rate));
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
