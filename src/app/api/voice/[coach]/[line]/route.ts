import { cacheLife } from "next/cache";
import { coachLine } from "@/lib/coach/coaches";
import { clonedSpeech, speech, type Language } from "@/lib/sarvam/speech";

/**
 * Each line is made once and then reused, so a busy day does not use up the Sarvam credits.
 * The cloned voice ID is part of the cache key, so a new recording replaces the old lines.
 */
async function say(text: string, voice: string, language: Language, clonedVoiceId: string | null) {
  "use cache";
  const result = clonedVoiceId ? await clonedSpeech(text, clonedVoiceId, language) : await speech(text, "mp3", { voice, language });
  // Retry failures soon. A successful fallback has its own cache entry.
  if (result.ok) cacheLife("max");
  else cacheLife("seconds");
  return result;
}

/** The coach's voice: a short MP3 of one known line, in the chosen coach's voice. */
export async function GET(_request: Request, { params }: RouteContext<"/api/voice/[coach]/[line]">) {
  const { coach, line } = await params;
  const found = coachLine(coach, line);
  if (!found) return Response.json({ error: "Unknown line" }, { status: 404 });

  const cloned = (found.clonedVoiceEnv && process.env[found.clonedVoiceEnv]?.trim()) || null;
  let result = await say(found.text, found.voice, found.language, cloned);
  const fallback = cloned !== null && !result.ok;
  if (fallback) {
    console.warn(`Sarvam voice cloning failed for ${coach}/${line}. Trying Bulbul.`);
    result = await say(found.text, found.voice, found.language, null);
  }
  if (!result.ok) {
    console.error(`Sarvam voice failed for ${coach}/${line} (${result.status})`);
    return Response.json({ error: "The voice is not available" }, { status: 502 });
  }
  return new Response(Buffer.from(result.base64, "base64"), {
    headers: {
      "Content-Type": "audio/mpeg",
      // Never let a temporary Bulbul fallback replace the clone in a browser or CDN.
      "Cache-Control": fallback ? "no-store" : "public, max-age=604800, s-maxage=2592000",
    },
  });
}
