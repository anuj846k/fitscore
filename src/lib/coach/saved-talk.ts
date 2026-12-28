import type { LanguageId } from "../languages/languages.ts";
import type { CoachId } from "./coaches.ts";
import type { Round } from "./round.ts";

/** One thing the coach said. `question` is null when the coach talks about the result. */
export type Turn = { coach: CoachId; language: LanguageId; question: string | null; text: string; audio: string | null };
type Talk = { asked: number; turns: Turn[] };

/** For each result. It keeps the cost low. */
export const MAX_QUESTIONS = 5;

const KEY = "fitscore:coach-talk";
/**
 * Inside the phone app, the talk is gone when the page closes. The app cannot delete what a page keeps for longer,
 * and "Delete my data" must delete everything.
 */
const storage = () => ("ReactNativeWebView" in window ? window.sessionStorage : window.localStorage);
const resultOf = ({ plan, profile, results }: Round) => JSON.stringify([plan, profile, results]);

/** What the coach already said about this result, so a reload does not ask Sarvam again. */
export function readTalk(round: Round): Talk {
  try {
    const saved = JSON.parse(storage().getItem(KEY) ?? "null");
    if (saved?.result === resultOf(round) && Array.isArray(saved.turns)) return { asked: Number(saved.asked) || 0, turns: saved.turns };
  } catch {
    // Storage is blocked or broken: start again.
  }
  return { asked: 0, turns: [] };
}

export function saveTalk(round: Round, { asked, turns }: Talk) {
  const save = (kept: Turn[]) => storage().setItem(KEY, JSON.stringify({ result: resultOf(round), asked, turns: kept }));
  try {
    save(turns);
  } catch {
    // Storage is full: the sound is the large part, so keep only the words.
    try {
      save(turns.map((turn) => ({ ...turn, audio: null })));
    } catch {
      // Storage is blocked: the talk lasts for this page only.
    }
  }
}
