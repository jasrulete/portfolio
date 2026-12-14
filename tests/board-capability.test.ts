import { test } from "node:test";
import assert from "node:assert/strict";
import { wantsWebglBoard } from "../src/board-capability.ts";

const ok = { width: 1366, finePointer: true, saveData: false, reducedMotion: false, webgl2: true, forcedOff: false };

test("a wide, fine-pointer, WebGL2 visitor gets the board", () => {
  assert.equal(wantsWebglBoard(ok), true);
  assert.equal(wantsWebglBoard({ ...ok, width: 768 }), true);
});
test("everyone else keeps the DOM board", () => {
  assert.equal(wantsWebglBoard({ ...ok, width: 767 }), false);
  assert.equal(wantsWebglBoard({ ...ok, finePointer: false }), false);
  assert.equal(wantsWebglBoard({ ...ok, saveData: true }), false);
  assert.equal(wantsWebglBoard({ ...ok, reducedMotion: true }), false);
  assert.equal(wantsWebglBoard({ ...ok, webgl2: false }), false);
  assert.equal(wantsWebglBoard({ ...ok, forcedOff: true }), false);
});
