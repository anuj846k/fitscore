import { createLimit } from "@/lib/coach/limit";
import { ERRORS, type CoachError, type ErrorCode } from "@/lib/coach/reply";
import { parseReport, reportMessage } from "@/lib/coach/report";

const allow = createLimit(10, 10 * 60_000);
const TIMEOUT_MS = 8000;

function fail(code: ErrorCode) {
  const { status, message } = ERRORS[code];
  return Response.json({ error: { code, message } } satisfies CoachError, { status });
}

/** Sends a reported answer of the coach to the private channel of the maker. We store nothing here. */
export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") !== "same-origin") return fail("badRequest");
  const report = parseReport(await request.json().catch(() => null));
  if (!report) return fail("badRequest");
  if (!allow(request.headers.get("x-forwarded-for") ?? "local", Date.now())) return fail("tooMany");

  const channel = process.env.COACH_REPORT_WEBHOOK_URL?.trim();
  if (!channel) {
    console.error("Coach report: COACH_REPORT_WEBHOOK_URL is not set, so nobody gets this report.");
    return fail("reportFailed");
  }
  try {
    const sent = await fetch(channel, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reportMessage(report)),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (sent.ok) return new Response(null, { status: 204 });
    console.error("Coach report:", sent.status);
  } catch (e) {
    console.error("Coach report:", e instanceof Error ? e.name : "failed");
  }
  return fail("reportFailed");
}
