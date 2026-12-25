import type { SessionStatus } from "@/lib/pose/session";

/** What the screen says for each tracking state. */
export const messages: Record<SessionStatus, string> = {
  empty: "Step into the picture. The camera must see your whole body, from the side.",
  choose: "More than one person is in the picture. Tap the person doing the exercise.",
  counting: "Counting. Keep your form.",
  turn: "Turn so the camera can see the joints this exercise needs.",
  searching: "Looking for you…",
  lost: "Lost you. Tap yourself again.",
  blocked: "Someone is in front of you. Counting stopped until they move.",
};

/** Class names for the round option buttons. */
export const toggle = (active: boolean) =>
  `min-h-11 cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
    active ? "bg-text text-bg" : "bg-raised text-text hover:bg-line"
  }`;
