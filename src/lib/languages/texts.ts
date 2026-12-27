import { messages } from "../../components/camera/camera-copy.ts";
import { COACHES } from "../coach/coaches.ts";
import { EXERCISES } from "../pose/exercises/index.ts";

/** What the counters say on the screen. A test checks that no line is missing here. */
const COUNTER_TEXTS = [
  "Not counted: go lower, chest near the floor.",
  "Not counted: keep your body straight.",
  "Not counted: go lower, thighs level.",
  "Not counted: stand all the way up.",
  "Not counted: chin over the bar.",
  "Not counted: straighten your arms first.",
  "Not counted: knee up to your hip.",
  "Not counted: turn to face the phone.",
  "Get down into position, side-on.",
  "Stand up, side-on.",
  "Stand up tall, facing the phone.",
  "Hang from the bar with straight arms.",
  "Stay side-on so the camera can see you.",
  "Get into the plank: up on your forearms and toes, body flat.",
  "Knees off the floor: straighten your legs.",
  "Hips too low: lift them.",
  "Hips too high: lower them.",
];

/** Lines with a number, with the samples from translate.ts. */
const NUMBER_TEXTS = [
  "Hold ended at 0:25.",
  "Time is up. Final count: 25.",
  "The video ended. Final count: 25.",
  "The video ended. Final time: 0:25.",
];

const exercises = Object.values(EXERCISES);

/** What the coach says in every language, by clip name: the Calm coach's lines and the "How to do it" steps. */
export const SPOKEN: Record<string, string> = {
  ...COACHES.calm.lines,
  ...Object.fromEntries(exercises.flatMap((e) => e.cues.map((cue, i) => [`${e.id}-${i}`, cue]))),
};

/** Counts such as "5!" need no translation: each voice reads the number in its own language. */
export const COUNTS = Object.values(SPOKEN).filter((line) => /^\d+!$/.test(line));

/** Every English line that needs a translation. */
export const LINES = [
  ...new Set([
    ...Object.values(SPOKEN).filter((line) => !COUNTS.includes(line)),
    ...Object.values(messages),
    "Nobody there. Tap on a person.",
    ...exercises.flatMap((e) => [e.setup, e.turn]),
    ...COUNTER_TEXTS,
    ...NUMBER_TEXTS,
  ]),
];
