import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { loadFonts } from "./fonts.ts";

const NAMES: Record<string, string> = {
  "--font-gabarito": '"Gabarito", "Gabarito Fallback"',
  "--font-atkinson": '"Atkinson Hyperlegible Next"',
  "--font-caveat": '"Caveat", "Caveat Fallback"',
};

/** A browser that loads every font in the list, and fails when one of them is missing, as document.fonts.load does. */
function browser(missing: string[], names = NAMES) {
  const asked: string[] = [];
  const page = {
    documentElement: {},
    fonts: {
      load(font: string) {
        asked.push(font);
        return missing.some((name) => font.includes(`"${name}"`)) ? Promise.reject(new Error("A network error occurred.")) : Promise.resolve([]);
      },
    },
  };
  Object.assign(globalThis, { document: page, getComputedStyle: () => ({ getPropertyValue: (v: string) => names[v] ?? "" }) });
  return asked;
}

afterEach(() => {
  Reflect.deleteProperty(globalThis, "document");
  Reflect.deleteProperty(globalThis, "getComputedStyle");
});

test("card fonts: a phone without Arial (Android) still gets the card, with our own fonts loaded", async () => {
  const asked = browser(["Gabarito Fallback", "Caveat Fallback"]);
  const fonts = await loadFonts();
  assert.deepEqual(asked, ['900 100px "Gabarito"', '700 40px "Atkinson Hyperlegible Next"', '400 40px "Atkinson Hyperlegible Next"', '600 60px "Caveat"']);
  // The drawing keeps the full list, so the browser can still pick a backup for a missing letter.
  assert.equal(fonts.display, NAMES["--font-gabarito"]);
  assert.equal(fonts.hand, NAMES["--font-caveat"]);
});

test("card fonts: a font that does not load does not stop the card", async () => {
  browser(["Gabarito", "Atkinson Hyperlegible Next", "Caveat"]);
  assert.equal((await loadFonts()).body, NAMES["--font-atkinson"]);
});

test("card fonts: the system fonts are used when the page has none", async () => {
  const asked = browser([], {});
  assert.deepEqual(await loadFonts(), { display: "system-ui, sans-serif", body: "system-ui, sans-serif", hand: "cursive" });
  assert.equal(asked[0], "900 100px system-ui");
});
