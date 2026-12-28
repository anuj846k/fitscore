import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { coachReply } from "./reply.ts";
import type { Round } from "./round.ts";

const round: Round = { plan: "home", coach: "calm", language: "hi", profile: { age: 30, sex: "woman" }, results: { pushups: 12, squats: 30, highknees: 150, plank: 60 } };
const recording = new Blob(["sound"], { type: "audio/webm;codecs=opus" });
const GOOD = "पुश-अप्स 12 हैं।";
const MADE_UP = "आपने 777 कैलोरी जलाई।";

type Fake = { status?: number; json: unknown };
const text = (content: string): Fake => ({ json: { choices: [{ message: { content } }] } });
const voice: Fake = { json: { audios: ["bXAz"] } };
const heard = (transcript: string): Fake => ({ json: { transcript } });

/** Answers each request to Sarvam from a list, and remembers what was asked. */
function sarvam(...answers: Fake[]) {
  const asked: { path: string; body: string | FormData }[] = [];
  mock.method(globalThis, "fetch", async (url: string, { body }: { body: string | FormData }) => {
    asked.push({ path: new URL(url).pathname, body });
    const { status = 200, json } = answers.shift()!;
    return Response.json(json, { status });
  });
  return asked;
}

const before = { ...process.env };
beforeEach(() => {
  process.env.SARVAM_API_KEY = "test";
  process.env.SARVAM_USTAD_VOICE_ID = "ustad-voice";
  mock.method(console, "error", () => {});
});
afterEach(() => {
  mock.restoreAll();
  process.env = { ...before };
});

test("the result talk is written and spoken in the chosen language", async () => {
  const asked = sarvam(text(GOOD), voice);
  assert.deepEqual(await coachReply(round, null), { question: null, answer: { text: GOOD, audio: "bXAz" } });
  assert.deepEqual(asked.map((a) => a.path), ["/v2/chat/completions", "/text-to-speech"]);
  const spoken = JSON.parse(asked[1].body as string);
  assert.deepEqual([spoken.text, spoken.language_code, spoken.output_audio_codec], [GOOD, "hi-IN", "mp3"]);
});

test("a spoken question is heard first, and then answered", async () => {
  const asked = sarvam(heard("मेरे पुश-अप्स कैसे हैं?"), text(GOOD), voice);
  const reply = await coachReply(round, recording);
  assert.deepEqual(reply, { question: { text: "मेरे पुश-अप्स कैसे हैं?" }, answer: { text: GOOD, audio: "bXAz" } });
  const form = asked[0].body as FormData;
  const file = form.get("file") as File;
  assert.deepEqual([asked[0].path, form.get("language_code"), file.type, file.name], ["/speech-to-text", "hi-IN", "audio/webm", "question.webm"]);
  assert.match(asked[1].body as string, /My question: मेरे पुश-अप्स कैसे हैं\?/);
});

test("silence or a broken recording is not sent to the coach", async () => {
  for (const answer of [heard(""), { status: 400, json: { error: {} } }, { status: 422, json: { error: {} } }]) {
    const asked = sarvam(answer);
    assert.equal(await coachReply(round, recording), "notHeard");
    assert.equal(asked.length, 1);
  }
});

test("a made-up number is written again, and is left out when it comes back", async () => {
  sarvam(text(MADE_UP), text(GOOD), voice);
  assert.deepEqual(await coachReply(round, null), { question: null, answer: { text: GOOD, audio: "bXAz" } });
  sarvam(text(MADE_UP), text(`${MADE_UP} ${GOOD}`), voice);
  assert.deepEqual(await coachReply(round, null), { question: null, answer: { text: GOOD, audio: "bXAz" } });
  sarvam(text(MADE_UP), text(MADE_UP));
  assert.equal(await coachReply(round, null), "busy");
});

test("when only the voice fails, people can still read the answer", async () => {
  sarvam(text(GOOD), { status: 500, json: {} });
  assert.deepEqual(await coachReply(round, null), { question: null, answer: { text: GOOD, audio: null } });
});

test("Ustad Ji talks with his cloned voice and ends with his own line, but not after a question", async () => {
  const ustad: Round = { ...round, coach: "ustad" };
  const cloned: Fake = { json: { audio_b64: "Y2xvbmU=" } };
  let asked = sarvam(text(GOOD), cloned);
  const reply = await coachReply(ustad, null);
  assert.ok(typeof reply === "object" && reply.answer.text.startsWith(`${GOOD} `) && reply.answer.audio === "Y2xvbmU=");
  const form = asked[1].body as FormData;
  assert.deepEqual([asked[1].path, form.get("voice_id"), form.get("text")], ["/voices/clone", "ustad-voice", reply.answer.text]);
  asked = sarvam(heard("दर्द है"), text(GOOD), cloned);
  assert.deepEqual(await coachReply(ustad, recording), { question: { text: "दर्द है" }, answer: { text: GOOD, audio: "Y2xvbmU=" } });
});

test("without the cloned voice, Ustad Ji has his Bulbul voice", async () => {
  const speaker = (asked: ReturnType<typeof sarvam>) => JSON.parse(asked.at(-1)!.body as string).speaker;
  const ustad: Round = { ...round, coach: "ustad" };
  let asked = sarvam(text(GOOD), { status: 500, json: {} }, voice);
  await coachReply(ustad, null);
  assert.deepEqual([asked.length, speaker(asked)], [3, "ratan_hi_sports"]);
  delete process.env.SARVAM_USTAD_VOICE_ID;
  asked = sarvam(text(GOOD), voice);
  await coachReply(ustad, null);
  assert.deepEqual([asked.length, speaker(asked)], [2, "ratan_hi_sports"]);
});

test("when Sarvam is busy, out of credits, or has no key, the coach says it is busy", async () => {
  for (const status of [402, 429, 500]) {
    sarvam({ status, json: {} });
    assert.equal(await coachReply(round, null), "busy");
    sarvam({ status, json: {} });
    assert.equal(await coachReply(round, recording), "busy");
  }
  delete process.env.SARVAM_API_KEY;
  const asked = sarvam();
  assert.equal(await coachReply(round, null), "busy");
  assert.equal(asked.length, 0);
});
