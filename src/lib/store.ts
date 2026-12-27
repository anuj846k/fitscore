import { useSyncExternalStore } from "react";
import { isLanguageId, type LanguageId } from "./languages/languages.ts";
import { MAX_AGE, METRICS, MIN_AGE } from "./score/levels.ts";
import { PLANS, type PlanId, type Profile, type Result, type StepId } from "./score/plans.ts";

/** Everything is kept on this device only. Nothing is sent to a server. */
export type Saved = {
  profile: Profile | null;
  plan: PlanId | null;
  /** The language of the coach. */
  language: LanguageId;
  results: Partial<Record<StepId, Result>>;
  history: { date: string; plan: PlanId; score: number }[];
};

const KEY = "fitscore:v1";
const EMPTY: Saved = { profile: null, plan: null, language: "en", results: {}, history: [] };

const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Saved } = { raw: null, value: EMPTY };
/** True when the browser cannot store data: the data then lives in memory for this visit only. */
let memoryOnly = false;

function isProfile(p: unknown): p is Profile {
  const x = p as Profile;
  return !!x && Number.isInteger(x.age) && x.age >= MIN_AGE && x.age <= MAX_AGE && (x.sex === "man" || x.sex === "woman");
}

/** Leaves out results of exercises that are no longer in FitScore, such as rowing: there is no chart to rate them on. */
const knownResults = (results: Saved["results"]): Saved["results"] =>
  Object.fromEntries(Object.entries(results).filter(([, r]) => METRICS.includes(r?.metric)));

/** Reads and checks the saved data; anything broken or from an old version is ignored. */
function parse(raw: string | null): Saved {
  if (!raw) return EMPTY;
  try {
    const data = JSON.parse(raw) as Partial<Saved>;
    return {
      profile: isProfile(data.profile) ? data.profile : null,
      plan: data.plan && data.plan in PLANS ? data.plan : null,
      language: isLanguageId(data.language) ? data.language : "en",
      results: data.results && typeof data.results === "object" ? knownResults(data.results) : {},
      // Scores from before the 0-100 scale (300-850) would make "since last time" wrong, so they are dropped.
      history: Array.isArray(data.history) ? data.history.filter((h) => typeof h?.score === "number" && h.score <= 100) : [],
    };
  } catch {
    return EMPTY;
  }
}

export function readSaved(): Saved {
  if (memoryOnly) return cache.value;
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    // Private mode or storage blocked: work without saving.
    memoryOnly = true;
    return cache.value;
  }
  if (raw !== cache.raw) cache = { raw, value: parse(raw) };
  return cache.value;
}

function withoutPhotos(saved: Saved): Saved {
  const results = Object.fromEntries(Object.entries(saved.results).map(([k, r]) => [k, { ...r, snapshot: undefined }]));
  return { ...saved, results };
}

function write(next: Saved) {
  let raw = JSON.stringify(next);
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // Storage is full: photos are the large part, so keep the results without them.
    try {
      raw = JSON.stringify(withoutPhotos(next));
      window.localStorage.setItem(KEY, raw);
    } catch {
      // Storage is blocked; keep the data for this visit only.
      memoryOnly = true;
    }
  }
  cache = { raw, value: next };
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The saved data, or null while rendering on the server (before the browser can be read). */
export function useSaved(): Saved | null {
  return useSyncExternalStore(subscribe, readSaved, () => null);
}

export function chooseLanguage(language: LanguageId) {
  write({ ...readSaved(), language });
}

export function startPlan(plan: PlanId, profile: Profile) {
  write({ ...readSaved(), plan, profile, results: {} });
}

export function saveResult(step: StepId, result: Result) {
  const saved = readSaved();
  write({ ...saved, results: { ...saved.results, [step]: result } });
}

/** Keeps one history entry per finished round, so a reload does not add it twice. */
export function recordScore(plan: PlanId, score: number) {
  const saved = readSaved();
  const today = new Date().toISOString().slice(0, 10);
  const last = saved.history.at(-1);
  if (last && last.date === today && last.plan === plan && last.score === score) return;
  write({ ...saved, history: [...saved.history, { date: today, plan, score }].slice(-50) });
}

export function forgetEverything() {
  write(EMPTY);
}
