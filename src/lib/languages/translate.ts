/** English line -> the same line in another language. */
export type Texts = Record<string, string>;

/** Lines with a number are translated one time, with these samples in place of the number. */
const SAMPLES: [RegExp, string][] = [
  [/\d+:\d\d/, "0:25"],
  [/\d+(?=\.$)/, "25"],
];

/** The line in the chosen language. A line without a translation stays in English. */
export function translate(texts: Texts, line: string): string {
  if (texts[line]) return texts[line];
  for (const [number, sample] of SAMPLES) {
    const found = number.exec(line)?.[0];
    const whole = found && texts[line.replace(number, sample)];
    if (whole) return whole.replace(sample, found);
  }
  // A plank that ends says two things: "Hold ended at 0:09. Hips too low: lift them."
  const [first, rest] = line.split(/(?<=\d\.) /, 2);
  return rest ? `${translate(texts, first)} ${translate(texts, rest)}` : line;
}
