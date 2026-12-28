import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { colors } from "./theme.ts";

test("the app has the colors of the website", () => {
  const css = readFileSync(new URL("../../../src/app/globals.css", import.meta.url), "utf8");
  for (const [name, value] of Object.entries(colors)) assert.match(css, new RegExp(`--color-${name}: ${value};`), name);
});
