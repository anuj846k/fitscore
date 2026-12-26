// Shared by the scripts that record voices. Needs ffmpeg.
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";

/** Asks Sarvam for speech and saves it as a small MP3. It waits and tries again when Sarvam is busy. */
export async function saveSpeech(ask, file, tries = 0) {
  const result = await ask();
  if (!result.ok && result.status === 429 && tries < 5) {
    const wait = 10 * (tries + 1);
    console.log(`rate limited, waiting ${wait} s`);
    await new Promise((r) => setTimeout(r, wait * 1000));
    return saveSpeech(ask, file, tries + 1);
  }
  if (!result.ok) throw new Error(`${result.status} ${result.error}`);
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, Buffer.from(result.base64, "base64"));
  // Trim silence at both ends, even out the loudness, and save as a small MP3.
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", tmp, "-af",
    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5",
    "-ac", "1", "-b:a", "64k", file]);
  rmSync(tmp);
}
