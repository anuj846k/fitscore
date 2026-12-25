import assert from "node:assert/strict";
import { test } from "node:test";
import { caption, decodeShare, encodeShare, shareLinks } from "./share.ts";

const result = { score: 63, rating: "Very good" as const, type: "The Climber", plan: "gym" as const };

test("a share code round-trips", () => {
  assert.deepEqual(decodeShare(encodeShare(result)), result);
});

test("edited or broken share codes are refused", () => {
  const bad = (raw: string) => btoa(raw).replace(/=+$/, "");
  assert.equal(decodeShare(bad("101.3.3.gym")), null); // score above 100
  assert.equal(decodeShare(bad("50.9.3.gym")), null); // unknown rating
  assert.equal(decodeShare(bad("50.3.99.gym")), null); // unknown type
  assert.equal(decodeShare(bad("50.3.3.moon")), null); // unknown round
  assert.equal(decodeShare("%%%"), null);
});

test("the caption has the score, the link and the hashtags", () => {
  const text = caption(result, "https://fitscore.example/s/x");
  assert.match(text, /63\/100/);
  assert.match(text, /https:\/\/fitscore\.example\/s\/x/);
  assert.match(text, /#FitScore2027/);
  assert.ok(text.length <= 280);
});

test("share links open each app with the text or link filled in", () => {
  const links = shareLinks(result, "https://fitscore.example/s/x");
  assert.match(links.x, /^https:\/\/x\.com\/intent\/post\?text=.*&url=https%3A%2F%2Ffitscore\.example/);
  assert.match(links.whatsapp, /^https:\/\/wa\.me\/\?text=.*63/);
  assert.match(links.facebook, /sharer\.php\?u=https%3A/);
  assert.match(links.linkedin, /share-offsite\/\?url=https%3A/);
});
