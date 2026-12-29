"use client";

import { useEffect, useRef, useState } from "react";
import { toggle } from "@/components/camera/camera-copy";
import { readChoice } from "@/components/camera/use-coach-voice";
import { LanguageSelect } from "@/components/language-select";
import { MicIcon, pillPrimary, SpeakerIcon } from "@/components/ui";
import { COACH_IDS, COACHES, type CoachId } from "@/lib/coach/coaches";
import type { CoachError, CoachReply } from "@/lib/coach/reply";
import { withCoach, type Round } from "@/lib/coach/round";
import { MAX_QUESTIONS, readTalk, saveTalk, type Turn } from "@/lib/coach/saved-talk";
import { ReportAnswer } from "./report-answer";
import { usePlayer } from "./use-player";
import { useRecorder } from "./use-recorder";

const NO_MIC = "The microphone is off. Allow it in your browser settings, then try again.";
const NO_NETWORK = "The coach did not answer. Check your connection and try again.";

type Props = {
  round: Round;
  startWith?: CoachId;
  /** In the phone app, people can report each answer. */
  canReport?: boolean;
};

/** The coach talks about the finished round, and answers spoken questions about it. Sarvam is asked only after a tap. */
export function ResultCoach({ round: result, startWith, canReport = false }: Props) {
  // It starts with the coach from the exercises.
  const [coach, setCoach] = useState<CoachId>(() => startWith ?? (readChoice() === "ustad" ? "ustad" : "calm"));
  const round = withCoach(result, coach);
  const [{ asked, turns }, setTalk] = useState(() => readTalk(round));
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState("");
  const requestRef = useRef<AbortController | null>(null);
  const player = usePlayer();
  const recorder = useRecorder((recording) => void send(recording));
  useEffect(() => () => requestRef.current?.abort(), []);

  const { language } = round;
  const heard = turns.some((turn) => turn.question === null && turn.language === language && turn.coach === coach);
  const questionsLeft = MAX_QUESTIONS - asked;

  async function send(question: Blob | null) {
    const { signal } = (requestRef.current = new AbortController());
    setWaiting(true);
    setError("");
    const body = new FormData();
    body.set("round", JSON.stringify(round));
    if (question) body.set("question", question, "question");
    try {
      const res = await fetch("/api/coach", { method: "POST", body, signal });
      const reply = (await res.json()) as CoachReply | CoachError;
      if ("error" in reply) return setError(reply.error.message);
      const turn: Turn = { coach, language, question: reply.question?.text ?? null, ...reply.answer };
      const talk = { asked: asked + (question ? 1 : 0), turns: [...turns, turn] };
      setTalk(talk);
      saveTalk(round, talk);
      if (turn.audio) player.play(turns.length, turn.audio);
    } catch {
      if (!signal.aborted) setError(NO_NETWORK);
    } finally {
      if (!signal.aborted) setWaiting(false);
    }
  }

  // The sound has to start inside the tap, or phones block it.
  function hear() {
    player.unlock();
    void send(null);
  }

  async function ask() {
    player.unlock();
    setError("");
    if (!(await recorder.start())) setError(NO_MIC);
  }

  return (
    <section className="min-w-0 rounded-[20px] border border-line bg-card p-5 sm:p-6 lg:col-start-1">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-black">Your coach</h2>
        {coach === "ustad" ? <p className="flex min-h-11 items-center text-sm text-muted">Speaks Hindi</p> : <LanguageSelect aria-label="Coach language" className="min-h-11 text-sm" />}
      </div>
      <div role="group" aria-label="Who talks" className="mt-3 flex flex-wrap gap-2">
        {COACH_IDS.map((id) => (
          <button key={id} type="button" className={toggle(coach === id)} aria-pressed={coach === id} disabled={waiting || recorder.secondsLeft !== null} onClick={() => setCoach(id)}>
            {COACHES[id].name}
          </button>
        ))}
      </div>
      <p className="mt-3 text-muted">Hear what your result means and what to practise next. Then ask a question, in your own language.</p>

      <ul aria-live="polite" className="mt-4 grid gap-3 empty:hidden">
        {turns.map((turn, i) => (
          <li key={i} className="rounded-2xl bg-raised p-4">
            {turn.coach === "ustad" && <p className="mb-1 text-sm font-bold text-muted">{COACHES.ustad.name}</p>}
            {turn.question && (
              <p lang={turn.language} className="mb-2 font-bold text-accent">
                “{turn.question}”
              </p>
            )}
            <p lang={turn.language}>{turn.text}</p>
            {turn.audio && (
              <button
                type="button"
                onClick={() => (player.playing === i ? player.stop() : player.play(i, turn.audio!))}
                className="mt-1 -mb-2 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline"
              >
                <SpeakerIcon on={player.playing === i} />
                {player.playing === i ? "Stop" : "Play again"}
              </button>
            )}
            {canReport && (
              <div>
                <ReportAnswer answer={{ text: turn.text, coach: turn.coach, language: turn.language }} />
              </div>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {waiting ? (
          <p role="status" className="flex min-h-12 items-center font-semibold">
            <span className="mr-3 size-2.5 animate-pulse rounded-full bg-accent" aria-hidden="true" />
            Your coach is thinking…
          </p>
        ) : recorder.secondsLeft !== null ? (
          <>
            <button type="button" onClick={recorder.finish} className={pillPrimary}>
              <MicIcon /> Send my question
            </button>
            <button type="button" onClick={recorder.cancel} className={`${toggle(false)} min-h-12`}>
              Cancel
            </button>
            <p role="timer" className="flex items-center text-sm text-muted tabular-nums">
              <span className="mr-2 size-2.5 animate-pulse rounded-full bg-poor" aria-hidden="true" />
              Listening, {recorder.secondsLeft} s left
            </p>
          </>
        ) : (
          <>
            {!heard && (
              <button type="button" onClick={hear} className={pillPrimary}>
                <SpeakerIcon on={false} /> Hear from {coach === "ustad" ? COACHES.ustad.name : "your coach"}
              </button>
            )}
            {questionsLeft > 0 ? (
              <button type="button" onClick={ask} className={heard ? pillPrimary : `${toggle(false)} inline-flex min-h-12 items-center gap-2`}>
                <MicIcon /> Ask a question
              </button>
            ) : (
              <p className="text-sm text-muted">You asked all {MAX_QUESTIONS} questions for this result. Do a new round to ask more.</p>
            )}
            {asked > 0 && questionsLeft > 0 && <p className="text-sm text-muted">{questionsLeft === 1 ? "1 question left" : `${questionsLeft} questions left`}</p>}
          </>
        )}
      </div>
      <p role="alert" className="mt-3 text-sm text-fair empty:hidden">
        {error}
      </p>
      <p className="mt-4 text-xs text-muted">
        When you tap, your age, sex, results and question go to our server and to Sarvam AI, which writes and speaks the answer. We do not keep them. Your photos and
        videos stay on this device. The coach is an AI. It can be wrong, and it is not a doctor.
      </p>
    </section>
  );
}
