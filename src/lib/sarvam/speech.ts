import type { LanguageCode } from "../languages/languages.ts";
import { callSarvam, type Answer } from "./call.ts";

/** Speech to and from text with Sarvam, for the server and for the scripts that record voices. */
export const MODEL = "bulbul:v4-flash";
export const VOICE = "sunny_en_social";

const forSpeech = (text: string) => text.replace(/°/g, " degrees");

/** A Bulbul voice. */
export function speech(
  text: string,
  codec: "mp3" | "wav",
  { voice = VOICE, language = "en-IN" }: { voice?: string; language?: LanguageCode } = {},
): Promise<Answer> {
  const body = JSON.stringify({
    text: forSpeech(text),
    language_code: language,
    model: MODEL,
    speaker: voice,
    speech_sample_rate: 24000,
    output_audio_codec: codec,
  });
  return callSarvam("/text-to-speech", body, (json) => (json.audios as string[] | undefined)?.[0]);
}

/** A voice cloned with Sarvam Instant Voice Cloning, from a person who agreed to it. */
export function clonedSpeech(text: string, voiceId: string, language: LanguageCode): Promise<Answer> {
  const form = new FormData();
  form.set("voice_id", voiceId);
  form.set("text", forSpeech(text));
  form.set("language_code", language);
  form.set("output_audio_codec", "mp3");
  return callSarvam("/voices/clone", form, (json) => json.audio_b64 ?? json.audio);
}

/** What Sarvam Saaras hears in a recording. "transcribe" writes numbers as digits, "verbatim" as words. */
export function hear(file: Blob, name: string, language: LanguageCode, mode: "transcribe" | "verbatim" = "transcribe"): Promise<Answer> {
  const form = new FormData();
  form.set("file", file, name);
  form.set("model", "saaras:v4");
  form.set("mode", mode);
  form.set("language_code", language);
  return callSarvam("/speech-to-text", form, (json) => json.transcript);
}

/**
 * Checks that a voice said the whole line: this is what Saaras hears in the recording.
 * Numbers come back the way the line has them: as digits, or as words.
 */
export const listen = (file: Blob, line: string, language: LanguageCode) => hear(file, "clip.mp3", language, /\d/.test(line) ? "transcribe" : "verbatim");
