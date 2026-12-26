/** Turns text into speech with Sarvam. Only for the scripts that record voices: it reads the API key. */
export const MODEL = "bulbul:v4-flash";
export const VOICE = "sunny_en_social";

export type Language = "en-IN" | "hi-IN";
export type Speech = { ok: true; base64: string } | { ok: false; status: number; error: string };

const forSpeech = (text: string) => text.replace(/°/g, " degrees");

async function call(path: string, body: string | FormData, pick: (json: Record<string, unknown>) => unknown): Promise<Speech> {
  const key = process.env.SARVAM_API_KEY;
  if (!key) return { ok: false, status: 503, error: "SARVAM_API_KEY is not set" };
  try {
    const res = await fetch(`https://api.sarvam.ai${path}`, {
      method: "POST",
      headers: { "api-subscription-key": key, ...(typeof body === "string" ? { "Content-Type": "application/json" } : {}) },
      body,
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) return { ok: false, status: res.status, error: (await res.text()).slice(0, 300) };
    const base64 = pick(await res.json());
    return typeof base64 === "string" && base64 ? { ok: true, base64 } : { ok: false, status: 502, error: "No audio in the response" };
  } catch (e) {
    return { ok: false, status: 504, error: String(e) };
  }
}

/** A Bulbul voice. */
export function speech(
  text: string,
  codec: "mp3" | "wav",
  { voice = VOICE, language = "en-IN" }: { voice?: string; language?: Language } = {},
): Promise<Speech> {
  const body = JSON.stringify({
    text: forSpeech(text),
    language_code: language,
    model: MODEL,
    speaker: voice,
    speech_sample_rate: 24000,
    output_audio_codec: codec,
  });
  return call("/text-to-speech", body, (json) => (json.audios as string[] | undefined)?.[0]);
}

/** A voice cloned with Sarvam Instant Voice Cloning, from a person who agreed to it. */
export function clonedSpeech(text: string, voiceId: string, language: Language): Promise<Speech> {
  const form = new FormData();
  form.set("voice_id", voiceId);
  form.set("text", forSpeech(text));
  form.set("language_code", language);
  form.set("output_audio_codec", "mp3");
  return call("/voices/clone", form, (json) => json.audio_b64 ?? json.audio);
}
