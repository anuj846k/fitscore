import "expo-sqlite/localStorage/install";
import { useSyncExternalStore } from "react";
import { localToday } from "@/lib/calendar";
import type { StepId } from "@/lib/score/plans";
import type { DailyExercise } from "./daily";
import { EMPTY, parseSaved, withDaily, withTestStep, type Saved } from "./saved";

const KEY = "fitscore:app:v1";

const listeners = new Set<() => void>();
let current: Saved | null = null;

export function readSaved(): Saved {
  current ??= parseSaved(localStorage.getItem(KEY));
  return current;
}

function write(next: Saved) {
  current = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useSaved = () => useSyncExternalStore(subscribe, readSaved, readSaved);

/** Saves what people chose, for example the language. */
export const save = (part: Partial<Pick<Saved, "profile" | "language" | "coach" | "restDays">>) => write({ ...readSaved(), ...part });

export const saveDaily = (exercise: DailyExercise, value: number, target: number) =>
  write(withDaily(readSaved(), { date: localToday(), exercise, value, target }));

export const saveTestStep = (step: StepId, value: number) => write(withTestStep(readSaved(), step, value, localToday()));

export const forgetEverything = () => write(EMPTY);
