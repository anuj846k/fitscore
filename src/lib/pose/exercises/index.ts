import { chairStands } from "./chair-stands.ts";
import { plank } from "./plank.ts";
import { pullups } from "./pullups.ts";
import { pushups } from "./pushups.ts";
import { squats } from "./squats.ts";
import type { Counter } from "./types.ts";

export type ExerciseId = "pushups" | "chair-stands" | "squats" | "plank" | "pullups";

export type ExerciseInfo = {
  id: ExerciseId;
  name: string;
  unit: "reps" | "seconds";
  /** One line for the exercise list. */
  summary: string;
  /** Where to put the phone. */
  setup: string;
  /** Shown while the camera cannot see the joints this exercise needs. */
  turn: string;
  cues: string[];
  counter: Counter<unknown>;
};

/** Each counter keeps its own state type; the page only passes the state back to it. */
const erase = <S,>(counter: Counter<S>) => counter as unknown as Counter<unknown>;

export const EXERCISES: Record<ExerciseId, ExerciseInfo> = {
  pushups: {
    id: "pushups",
    name: "Push-ups",
    unit: "reps",
    summary: "As many as you can. Upper-body strength.",
    setup: "Put the phone on the floor, side-on, about 2 metres away.",
    turn: "Turn side-on so the camera can see your arm, hip and knee.",
    cues: [
      "Hands under your shoulders.",
      "Go down until your elbows bend to about 90°.",
      "Keep a straight line from shoulders to knees.",
      "Push up until your arms are straight.",
    ],
    counter: erase(pushups),
  },
  "chair-stands": {
    id: "chair-stands",
    name: "Chair stands",
    unit: "reps",
    summary: "As many as you can in 30 seconds. Leg strength.",
    setup: "Put the phone side-on, about 2 metres away, so it sees you and the chair.",
    turn: "Turn side-on so the camera can see your hip, knee and ankle.",
    cues: [
      "Sit in the middle of the chair, arms crossed on your chest.",
      "Stand up all the way: hips and knees straight.",
      "Sit back down fully, then stand again.",
      "The 30 seconds start when you first stand up.",
    ],
    counter: erase(chairStands),
  },
  squats: {
    id: "squats",
    name: "Squats",
    unit: "reps",
    summary: "As many as you can in 60 seconds. Leg strength.",
    setup: "Put the phone side-on, about 2 metres away, so it sees you from head to feet.",
    turn: "Turn side-on so the camera can see your hip, knee and ankle.",
    cues: [
      "Feet shoulder-width apart, arms out in front.",
      "Sit back and down until your thighs are level with the floor.",
      "Stand up all the way: hips and knees straight.",
      "The 60 seconds start when you come up from your first squat.",
    ],
    counter: erase(squats),
  },
  plank: {
    id: "plank",
    name: "Plank",
    unit: "seconds",
    summary: "Hold as long as you can. Core strength.",
    setup: "Put the phone on the floor, side-on, about 2 metres away.",
    turn: "Turn side-on so the camera can see your shoulder, hip and ankle.",
    cues: [
      "Forearms on the floor, elbows under your shoulders.",
      "Keep a straight line from shoulders to ankles.",
      "Do not let your hips drop or rise.",
      "The timer stops if your form breaks for more than a second.",
    ],
    counter: erase(plank),
  },
  pullups: {
    id: "pullups",
    name: "Pull-ups",
    unit: "reps",
    summary: "As many as you can. Back and arm strength.",
    setup: "Put the phone on a bench or let a friend film, so it sees your hands, head and body.",
    turn: "Make sure the camera can see your hands, elbows and face.",
    cues: [
      "Start from a dead hang with straight arms.",
      "Pull until your chin is over the bar.",
      "Lower all the way until your arms are straight.",
      "Swinging and half reps do not count.",
    ],
    counter: erase(pullups),
  },
};

export const EXERCISE_IDS = Object.keys(EXERCISES) as ExerciseId[];

export const isExerciseId = (id: string): id is ExerciseId => id in EXERCISES;
