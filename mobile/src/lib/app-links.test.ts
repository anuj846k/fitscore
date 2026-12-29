import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { cameraPath } from "../../../src/lib/app/bridge.ts";
import { encodeShare } from "../../../src/lib/share.ts";

const read = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));

test("the website lets this app open its challenge links, and only those", () => {
  const { android } = read("../../app.json").expo;
  const [{ relation, target }] = read("../../../public/.well-known/assetlinks.json");
  assert.deepEqual(relation, ["delegate_permission/common.handle_all_urls"]);
  assert.equal(target.package_name, android.package);
  for (const key of target.sha256_cert_fingerprints) assert.match(key, /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);

  const [{ autoVerify, data }] = android.intentFilters;
  assert.equal(autoVerify, true);
  assert.deepEqual(data, [{ scheme: "https", host: "getfitscore.vercel.app", pathPrefix: "/s/" }]);
  assert.ok(`/s/${encodeShare({ score: 58, rating: "Good", type: "The Rock", plan: "home" })}`.startsWith(data[0].pathPrefix));
  // The camera page has to open inside the app, not as a link to it.
  assert.ok(!cameraPath("squats", { target: 1, language: "en", coach: "off" }).startsWith(data[0].pathPrefix));
});
