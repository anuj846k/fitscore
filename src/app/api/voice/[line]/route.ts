import { cacheLife } from "next/cache";
import { lineText } from "@/lib/coach/lines";
import { speech } from "@/lib/sarvam/speech";

/** Each line is made once and then reused, so a busy day does not use up the Sarvam credits. */
async function say(text: string) {
  "use cache";
  const result = await speech(text, "mp3");
  // A failure must not stay in the cache.
  if (result.ok) cacheLife("max");
  else cacheLife("seconds");
  return result;
}

/** The coach's voice: a short MP3 of one known line. */
export async function GET(_request: Request, { params }: RouteContext<"/api/voice/[line]">) {
  const { line } = await params;
  const text = lineText(line);
  if (!text) return Response.json({ error: "Unknown line" }, { status: 404 });

  const result = await say(text);
  if (!result.ok) {
    console.error(`Sarvam voice failed (${result.status}): ${result.error}`);
    return Response.json({ error: "The voice is not available" }, { status: 502 });
  }
  return new Response(Buffer.from(result.base64, "base64"), {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=604800, s-maxage=2592000" },
  });
}
