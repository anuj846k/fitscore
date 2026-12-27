import assert from "node:assert/strict";
import { test } from "node:test";
import { sameWords } from "./same-words.ts";

test("punctuation and a second spelling of a word do not matter", () => {
  assert.ok(sameWords("5!", "5।"));
  assert.ok(sameWords("1 నిమిషం 30 సెకన్లు.", "1 నిమిషం 30 సెకండ్లు."));
  assert.ok(sameWords("नीचे जाइए, जब तक कोहनियाँ लगभग 90 डिग्री तक न मुड़ जाएँ।", "नीचे जाइए जब तक कोहनियां लगभग 90 डिग्री तक ना मुड़ जाएं।"));
});

test("a missing sentence, a wrong number and silence are caught", () => {
  assert.ok(!sameWords("समय पूरा हुआ। शाबाश!", "समय पूरा हुआ।"));
  assert.ok(!sameWords("45!", "40।"));
  assert.ok(!sameWords("कूल्हे ऊपर उठाइए।", ""));
});
