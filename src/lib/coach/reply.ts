import { LANGUAGES } from "../languages/languages.ts";
import { chat } from "../sarvam/chat.ts";
import type { Answer } from "../sarvam/call.ts";
import { clonedSpeech, hear, speech } from "../sarvam/speech.ts";
import { COACHES } from "./coaches.ts";
import type { Round } from "./round.ts";
import { lastLine, messagesFor, onlyKnownNumbers } from "./talk.ts";

/** What POST /api/coach answers. `audio` is a base64 MP3, or null when only the voice failed. */
export type CoachReply = {
  question: { text: string } | null;
  answer: { text: string; audio: string | null };
};

export const ERRORS = {
  badRequest: { status: 400, message: "This result cannot be read. Do the round again." },
  tooLarge: { status: 413, message: "The question is too long. Ask a shorter one." },
  notHeard: { status: 422, message: "I could not hear a question. Try again, a little louder." },
  tooMany: { status: 429, message: "That was a lot of questions. Try again in a few minutes." },
  busy: { status: 503, message: "The coach is busy. Try again in a moment." },
  reportFailed: { status: 503, message: "The report was not sent. Please try again later." },
} as const;
export type ErrorCode = keyof typeof ERRORS;
export type CoachError = { error: { code: ErrorCode; message: string } };

/** Longer than anybody can say in the recording time. */
const MAX_QUESTION_CHARS = 400;

/** The coach's text. If it has a made-up number, it is written again, one time. After that, the sentence with that number is left out. */
async function write(round: Round, question?: string): Promise<string | null> {
  let text = "";
  for (let i = 0; i < 2; i++) {
    const written = await chat(messagesFor(round, question));
    if (!written.ok) {
      console.error("Coach text:", written.status, written.error);
      return null;
    }
    text = onlyKnownNumbers(written.value, round, question);
    if (text === written.value) break;
  }
  return text || null;
}

/** The Calm coach has a Bulbul voice for each language. Ustad Ji has his cloned voice, or his Bulbul voice when there is no clone. */
async function speak(text: string, { coach, language }: Round): Promise<Answer> {
  const { code, voice } = LANGUAGES[language];
  if (coach === "calm") return speech(text, "mp3", { voice, language: code });
  const ustad = COACHES.ustad;
  const cloned = process.env[ustad.clonedVoiceEnv ?? ""]?.trim();
  if (cloned) {
    const spoken = await clonedSpeech(text, cloned, code);
    if (spoken.ok) return spoken;
    console.error("Cloned voice:", spoken.status, spoken.error);
  }
  return speech(text, "mp3", { voice: ustad.voice, language: code });
}

/** Saaras hears the question, Sarvam 105B writes the answer, and Bulbul speaks it. Without a question, the coach talks about the result. */
export async function coachReply(round: Round, recording: Blob | null): Promise<CoachReply | ErrorCode> {
  const { code } = LANGUAGES[round.language];
  let question: string | undefined;
  if (recording) {
    // Browsers add the codec to the type ("audio/webm;codecs=opus"). Sarvam needs only the type.
    const type = recording.type.split(";")[0] || "audio/webm";
    const heard = await hear(new Blob([recording], { type }), `question.${type.split("/")[1]}`, code);
    if (!heard.ok) {
      console.error("Coach question:", heard.status, heard.error);
      // 502: Sarvam answered, but there was no speech in the recording. 400 and 422: it cannot read the recording.
      return [400, 422, 502].includes(heard.status) ? "notHeard" : "busy";
    }
    question = heard.value.slice(0, MAX_QUESTION_CHARS);
  }

  const written = await write(round, question);
  if (!written) return "busy";
  const text = question ? written : `${written} ${lastLine(round)}`.trim();
  const spoken = await speak(text, round);
  if (!spoken.ok) console.error("Coach voice:", spoken.status, spoken.error);
  return { question: question ? { text: question } : null, answer: { text, audio: spoken.ok ? spoken.value : null } };
}
