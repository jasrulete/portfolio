import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

test("the CSP allows the pre-paint script by its exact hash", () => {
  const html = readFileSync("index.html", "utf8");
  // The pre-paint script is the only bare <script> tag; the module entry has a src.
  const start = html.indexOf("<script>") + "<script>".length;
  const script = html.slice(start, html.indexOf("</script>", start));
  const hash = "sha256-" + createHash("sha256").update(script, "utf8").digest("base64");
  assert.ok(html.includes(`'${hash}'`), hash);
});

test("no Blueprint colour, font or token is left", () => {
  const files = ["index.html", "public/favicon.svg", ...readdirSync("src", { recursive: true, encoding: "utf8" })
    .filter((f) => /\.(tsx?|css)$/.test(f)).map((f) => `src/${f}`)];
  const old = /0D2438|122C43|EAF1F7|FFB547|A2B7CA|6F95B8|5B7895|0F263B|9A5B00|1E1404|D6E0E9|F5F8FA|21405C|13_36_56|255_181_71|IBM Plex|-draft\b|sheet-(ink|muted|line)|bg-sheet/i;
  assert.deepEqual(files.filter((f) => old.test(readFileSync(f, "utf8"))), []);
});
