export type Answer = { ok: true; value: string } | { ok: false; status: number; error: string };

/** One request to Sarvam. It reads the API key, so it must not run in the browser. `pick` takes the text or the audio out of the answer. */
export async function callSarvam(path: string, body: string | FormData, pick: (json: Record<string, unknown>) => unknown): Promise<Answer> {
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
    const value = pick(await res.json());
    return typeof value === "string" && value ? { ok: true, value } : { ok: false, status: 502, error: "Nothing in the response" };
  } catch (e) {
    return { ok: false, status: 504, error: String(e) };
  }
}
