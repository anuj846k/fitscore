// Shared by the scripts that use Sarvam. saveSpeech needs ffmpeg.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Asks Sarvam for something. It waits and tries again when Sarvam is busy. */
export async function askSarvam(ask, tries = 0) {
  const result = await ask();
  if (!result.ok && result.status === 429 && tries < 5) {
    const wait = 10 * (tries + 1);
    console.log(`rate limited, waiting ${wait} s`);
    await new Promise((r) => setTimeout(r, wait * 1000));
    return askSarvam(ask, tries + 1);
  }
  if (!result.ok) throw new Error(`${result.status} ${result.error}`);
  return result.value;
}

/** Asks Sarvam for speech and saves it as a small MP3. */
export async function saveSpeech(ask, file) {
  const audio = await askSarvam(ask);
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, Buffer.from(audio, "base64"));
  // Trim silence at both ends, even out the loudness, and save as a small MP3.
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", tmp, "-af",
    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5",
    "-ac", "1", "-b:a", "64k", file]);
  rmSync(tmp);
}

/** Records the new and changed lines in a folder, or all of them with --force. `before` is the text of the clips from the last time. */
export async function recordLines(folder, lines, before, save) {
  mkdirSync(folder, { recursive: true });
  for (const [clip, text] of Object.entries(lines)) {
    const file = join(folder, `${clip}.mp3`);
    if (before[clip] === text && existsSync(file) && !process.argv.includes("--force")) continue;
    await save(text, file);
    console.log("saved", file);
  }
}
