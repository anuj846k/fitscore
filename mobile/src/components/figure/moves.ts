import { mix, type Pose, type XY } from "@/components/form-guide/draw";
import { legAt, PLANK, PUSHUP, SQUAT } from "@/components/form-guide/poses";
import type { DailyExercise } from "~/lib/daily";
import type { Sex } from "@/lib/score/levels";

export type Mood = "happy" | "strain" | "asleep";
export type Limb = Pick<Pose, "elbow" | "wrist">;

/** One picture of the figure. */
export type Frame = {
  pose: Pose;
  mood: Mood;
  farLeg?: Pick<Pose, "knee" | "ankle">;
  farArm?: Limb;
  /** Rotation of the head, in degrees. */
  headTurn?: number;
  footTurn?: number;
};

export type Move = {
  viewBox: string;
  /** End of the first hold, end of the move, end of the second hold (see depthAt). */
  beats: [number, number, number];
  label: string;
  frame: (depth: number) => Frame;
};

export type MoveId = Exclude<DailyExercise, "pushups"> | "pushups-toes" | "pushups-knees" | "cheer" | "sleep" | "wave";

const up = ([x, y]: XY, by: number): XY => [x, y - by];

function pushups(style: "toes" | "knees"): Move {
  const { up: top, down } = PUSHUP[style];
  return {
    viewBox: "96 50 224 112",
    beats: [0.18, 0.5, 0.66],
    label: "The figure does a push-up",
    frame: (depth) => ({ pose: mix(top, down, depth), mood: depth > 0.6 ? "strain" : "happy", footTurn: style === "toes" ? -55 : -20 }),
  };
}

const STANDING = "104 6 192 154";

const asleep: Pose = { head: [139, 137], shoulder: [160, 143], elbow: [176, 132], wrist: [190, 142], hip: [212, 146], knee: [236, 128], ankle: [252, 147] };

export const MOVES: Record<MoveId, Move> = {
  "pushups-toes": pushups("toes"),
  "pushups-knees": pushups("knees"),
  squats: {
    viewBox: STANDING,
    beats: [0.2, 0.45, 0.6],
    label: "The figure does a squat",
    frame: (depth) => ({ pose: mix(SQUAT.stand, SQUAT.bottom, depth), mood: depth > 0.6 ? "strain" : "happy" }),
  },
  highknees: {
    viewBox: STANDING,
    beats: [0.1, 0.5, 0.6],
    label: "The figure does high knees",
    frame: (depth) => ({
      pose: { ...SQUAT.stand, elbow: [186, 71], wrist: [203, 68], ...legAt(Math.max(0, 1 - 2 * depth)) },
      farLeg: legAt(Math.max(0, 2 * depth - 1)),
      mood: "happy",
    }),
  },
  plank: {
    viewBox: "92 62 220 104",
    beats: [0.6, 0.72, 0.86],
    label: "The figure holds a plank",
    frame: (depth) => ({ pose: mix(PLANK.good, PLANK.sag, depth), mood: depth > 0.4 ? "strain" : "happy", footTurn: -55 }),
  },
  cheer: {
    // More room at the top, for the hands during the jump.
    viewBox: "104 -8 192 168",
    beats: [0.1, 0.4, 0.5],
    label: "The figure jumps with both arms in the air",
    frame(depth) {
      const lift = 20 * depth;
      const s = SQUAT.stand;
      return {
        pose: { head: up(s.head, lift), shoulder: up(s.shoulder, lift), elbow: up([208, 40], lift), wrist: up([214, 22], lift), hip: up(s.hip, lift), knee: up([201, 120], lift), ankle: up([204, 146], lift * 0.9) },
        farArm: { elbow: up([176, 40], lift), wrist: up([169, 22], lift) },
        farLeg: { knee: up([184, 120], lift), ankle: up([179, 146], lift * 0.9) },
        mood: "happy",
      };
    },
  },
  wave: {
    viewBox: STANDING,
    beats: [0.05, 0.45, 0.55],
    label: "The figure waves",
    frame: (depth) => ({
      pose: { ...SQUAT.stand, elbow: [210, 50], wrist: [212 + 14 * depth, 32 + 4 * depth] },
      farArm: { elbow: [184, 72], wrist: [183, 90] },
      mood: "happy",
    }),
  },
  sleep: {
    viewBox: "100 62 192 104",
    beats: [0.1, 0.5, 0.6],
    label: "The figure sleeps on the floor",
    frame: (depth) => ({
      pose: { ...asleep, shoulder: up(asleep.shoulder, 2 * depth), elbow: up(asleep.elbow, 3 * depth), wrist: up(asleep.wrist, 3 * depth) },
      mood: "asleep",
      headTurn: -14,
    }),
  },
};

/** The women's push-up chart is for push-ups from the knees, so the figure does the same. */
export const moveOf = (exercise: DailyExercise, sex: Sex): MoveId => (exercise === "pushups" ? (sex === "woman" ? "pushups-knees" : "pushups-toes") : exercise);
