/** The colors of the website (src/app/globals.css). A test checks that both stay the same. */
export const colors = {
  bg: "#111111",
  card: "#1a1a1a",
  raised: "#242424",
  line: "#2a2a2a",
  text: "#f5f5f5",
  muted: "#b2b2b2",
  accent: "#f6ea5c",
  "on-accent": "#111111",
  "on-accent-muted": "#3b3712",
  poor: "#f87171",
  "step-1": "#5c5722",
  "step-2": "#857d2c",
  "step-3": "#aea43a",
  "step-4": "#d3c84b",
  "step-5": "#f6ea5c",
  paper: "#fdfdfc",
  ink: "#1d1d1f",
} as const;

export const fonts = {
  /** Big numbers and titles. */
  black: "Gabarito_900Black",
  title: "Gabarito_800ExtraBold",
  body: "AtkinsonHyperlegibleNext_400Regular",
  bold: "AtkinsonHyperlegibleNext_700Bold",
  /** What the drawn figure says. */
  hand: "Caveat_700Bold",
} as const;

/** The free space at the sides of every screen. */
export const GUTTER = 20;
