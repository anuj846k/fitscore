/** Turns text into speech with Sarvam Bulbul. Server only: it reads the API key. */
export const MODEL = "bulbul:v4-flash";
export const VOICE = "sunny_en_social";

export type Speech = { ok: true; base64: string } | { ok: false; status: number; error: string };

export async function speech(text: string, codec: "mp3" | "wav", voice = VOICE): Promise<Speech> {
  const key = process.env.SARVAM_API_KEY;
  if (!key) return { ok: false, status: 503, error: "SARVAM_API_KEY is not set" };
  try {
    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-subscription-key": key },
      body: JSON.stringify({
        text: text.replace(/°/g, " degrees"),
        language_code: "en-IN",
        model: MODEL,
        speaker: voice,
        speech_sample_rate: 24000,
        output_audio_codec: codec,
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) return { ok: false, status: res.status, error: (await res.text()).slice(0, 300) };
    const base64 = ((await res.json()) as { audios?: string[] }).audios?.[0];
    return base64 ? { ok: true, base64 } : { ok: false, status: 502, error: "No audio in the response" };
  } catch (e) {
    return { ok: false, status: 504, error: String(e) };
  }
}
