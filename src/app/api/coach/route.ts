import { createLimit } from "@/lib/coach/limit";
import { coachReply, ERRORS, type CoachError, type CoachReply, type ErrorCode } from "@/lib/coach/reply";
import { parseRound } from "@/lib/coach/round";

/** 15 seconds of speech is much smaller than this. */
const MAX_BYTES = 1_000_000;
const allow = createLimit(20, 10 * 60_000);

function fail(code: ErrorCode) {
  const { status, message } = ERRORS[code];
  return Response.json({ error: { code, message } } satisfies CoachError, { status });
}

/** The coach talks about a finished round, or answers a spoken question about it. Nothing is stored. */
export async function POST(request: Request) {
  // Only our own pages may use the coach. Browsers set this header, and a page cannot change it.
  if (request.headers.get("sec-fetch-site") !== "same-origin") return fail("badRequest");
  const size = Number(request.headers.get("content-length"));
  if (size > MAX_BYTES) return fail("tooLarge");

  const form = await request.formData().catch(() => null);
  const round = parseRound(form?.get("round"));
  const question = form?.get("question") ?? null;
  if (!round || typeof question === "string") return fail("badRequest");
  if (question && question.size > MAX_BYTES) return fail("tooLarge");
  if (!allow(request.headers.get("x-forwarded-for") ?? "local", Date.now())) return fail("tooMany");

  const reply = await coachReply(round, question);
  if (typeof reply === "string") return fail(reply);
  return Response.json(reply satisfies CoachReply);
}
