import { test } from "node:test";
import assert from "node:assert/strict";
import { cycleBasis, flapFrames, queueFlaps } from "../src/components/flap-frames.ts";

const settleFrame = (frames: string[], i: number) => {
  let k = frames.length - 1;
  while (k > 0 && frames[k - 1][i] === frames.at(-1)![i]) k--;
  return k;
};

test("ends on the target, padded to the longer string", () => {
  assert.equal(flapFrames("", "AB").at(-1), "AB");
  assert.equal(flapFrames("ABCD", "AB").at(-1), "AB  ");
});
test("an unchanged string is one frame", () => {
  assert.deepEqual(flapFrames("LIVE", "LIVE"), ["LIVE"]);
});
test("unchanged cells never move", () => {
  for (const f of flapFrames("AX", "AY")) assert.equal(f[0], "A");
});
test("a letter shows the CYCLE glyphs before it on the wheel, then lands", () => {
  assert.deepEqual(flapFrames(" ", "G").map((f) => f[0]), [" ", "B", "C", "D", "E", "F", "G"]);
});
test("cells settle left to right", () => {
  const frames = flapFrames("    ", "WXYZ");
  assert.deepEqual([0, 1, 2, 3].map((i) => settleFrame(frames, i)), [6, 7, 8, 9]);
});
test("digits flip once, straight to their value", () => {
  const frames = flapFrames("   ", "262");
  for (let i = 0; i < 3; i++) {
    const changes = frames.filter((f, k) => k > 0 && f[i] !== frames[k - 1][i]).length;
    assert.equal(changes, 1);
  }
});
test("lowercase is set in caps; glyphs off the wheel land without cycling", () => {
  assert.equal(flapFrames("", "ab").at(-1), "AB");
  assert.deepEqual(flapFrames(" ", "é").map((f) => f[0]), [" ", "É"]);
});

test("while cycling, the arriving text alone decides the cells and where the row may wrap", () => {
  const from = "NEXUS CRM: 469 UNIT TESTS AND 45 END-TO-END TESTS, RUN IN CI";
  const to = "RESEARCH-ENGINE: 504 TESTS, NO NETWORK";
  const runs = (basis: string) => basis.split(" ").filter(Boolean).map((w) => w.length);
  assert.deepEqual(runs(cycleBasis(from, to)), runs(to));
  assert.equal(cycleBasis(from, to).length, flapFrames(from, to)[0].length);
});
test("a row's newer cycle replaces its unfinished one, so it lands on the newest text", () => {
  const first = queueFlaps([], ["12:05"], ["12:06"], 0);
  const second = queueFlaps(first, ["12:06"], ["12:07"], 60_000);
  assert.equal(second.length, 1);
  assert.equal(second[0].frames.at(-1), "12:07");
  assert.equal(second[0].t0, 60_000);
});
test("only rows whose text changed get a cycle, and other rows keep theirs", () => {
  const plays = queueFlaps([], ["NOW BOARDING", "12:05"], ["NOW BOARDING", "12:06"], 5);
  assert.deepEqual(plays.map((p) => p.row), [1]);
  const both = queueFlaps(plays, ["NOW BOARDING", "12:06"], ["JERIC RULETE", "12:06"], 9);
  assert.deepEqual(both.map((p) => p.row), [1, 0]);
});
