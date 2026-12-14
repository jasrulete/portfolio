import { test } from "node:test";
import assert from "node:assert/strict";
import { flapFrames } from "../src/components/flap-frames.ts";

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
