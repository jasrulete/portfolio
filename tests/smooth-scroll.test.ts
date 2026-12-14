import { test } from "node:test";
import assert from "node:assert/strict";
import { hashId } from "../src/smooth-scroll.ts";

test("hashId reads the id a hash names", () => {
  assert.equal(hashId("#experience"), "experience");
  assert.equal(hashId("#pass-JR-02"), "pass-JR-02");
  assert.equal(hashId("#caf%C3%A9"), "café");
  assert.equal(hashId(""), "");
  assert.equal(hashId("#"), "");
});

test("hashId keeps a malformed escape as typed instead of throwing", () => {
  assert.equal(hashId("#100%"), "100%");
  assert.equal(hashId("#pass-%E0%A4%A"), "pass-%E0%A4%A");
});
