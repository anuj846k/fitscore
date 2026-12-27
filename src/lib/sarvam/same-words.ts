/** Letters and digits only, so that commas, spaces and joining marks do not matter. */
const plain = (text: string) => text.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");
const digits = (text: string) => (text.match(/\d+/g) ?? []).join(" ");

/** How many letters must be added, removed or changed to turn one text into the other. */
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** Part of the letters that may differ: the same word often has two spellings. */
const MAX_DIFFERENCE = 0.2;

/** True when what was heard is the line that had to be said. A wrong number is never accepted. */
export function sameWords(line: string, heard: string): boolean {
  const [a, b] = [plain(line), plain(heard)];
  return digits(line) === digits(heard) && distance(a, b) <= Math.max(a.length, b.length) * MAX_DIFFERENCE;
}
